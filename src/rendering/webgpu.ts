import type { InstrumentId } from '../content/types.js';
import { packUniformBuffer, type UniformFrame } from '../simulation/models.js';
import { getShaderSource } from './shaders.js';

export interface WebGPURendererHandle {
  readonly backend: 'WebGPU';
  render(frame: UniformFrame): void;
  dispose(): void;
}

export async function createWebGPURenderer(
  canvas: HTMLCanvasElement,
  instrumentId: InstrumentId,
  onDeviceLost: (reason: string) => void,
): Promise<WebGPURendererHandle | null> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
    return null;
  }

  try {
    const adapter = await navigator.gpu.requestAdapter({
      powerPreference: 'low-power',
    });
    if (!adapter) return null;

    const device = await adapter.requestDevice();
    const context = canvas.getContext('webgpu');
    if (!context) {
      device.destroy();
      return null;
    }

    const format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({
      device,
      format,
      alphaMode: 'opaque',
    });

    const shaderModule = device.createShaderModule({
      code: getShaderSource(instrumentId),
    });

    const uniformBuffer = device.createBuffer({
      size: 48, // 3 x vec4<f32> = 48 bytes (16-byte aligned)
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const bindGroupLayout = device.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.FRAGMENT | GPUShaderStage.VERTEX,
          buffer: { type: 'uniform' },
        },
      ],
    });

    const pipeline = device.createRenderPipeline({
      layout: device.createPipelineLayout({ bindGroupLayouts: [bindGroupLayout] }),
      vertex: {
        module: shaderModule,
        entryPoint: 'vs_main',
      },
      fragment: {
        module: shaderModule,
        entryPoint: 'fs_main',
        targets: [{ format }],
      },
      primitive: {
        topology: 'triangle-list',
      },
    });

    const bindGroup = device.createBindGroup({
      layout: bindGroupLayout,
      entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
    });

    let disposed = false;

    device.lost.then((info) => {
      if (!disposed) {
        onDeviceLost(info.message || info.reason || 'GPUDevice lost');
      }
    });

    return {
      backend: 'WebGPU',
      render(frame: UniformFrame) {
        if (disposed) return;
        const data = packUniformBuffer(frame);
        device.queue.writeBuffer(uniformBuffer, 0, data.buffer, data.byteOffset, data.byteLength);

        const encoder = device.createCommandEncoder();
        const view = context.getCurrentTexture().createView();
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            {
              view,
              clearValue: { r: 0.06, g: 0.075, b: 0.09, a: 1.0 },
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.draw(3, 1, 0, 0);
        pass.end();
        device.queue.submit([encoder.finish()]);
      },
      dispose() {
        disposed = true;
        try {
          uniformBuffer.destroy();
          device.destroy();
        } catch {
          // Safe teardown
        }
      },
    };
  } catch {
    return null;
  }
}
