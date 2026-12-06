import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSequenceGl } from '../../lib/webgl/context';
import { createScene } from '../scenes';

import { createInThreadHost } from './inThreadHost';

import type { RendererCallbacks } from './host';

vi.mock('../../lib/webgl/context', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/webgl/context')>()),
  createSequenceGl: vi.fn(),
}));
vi.mock('../../lib/webgl/engine', () => ({
  SequenceEngine: class {
    stats = { drawCalls: 0, instances: 0, uniformCalls: 0, bufferUploads: 0 };
    beginFrame() {}
    dispose() {}
  },
}));
vi.mock('../scenes', () => ({ createScene: vi.fn() }));

class FakeCanvas extends EventTarget {
  width = 300;
  height = 150;
}

function makeScene() {
  return { init: vi.fn(), draw: vi.fn(), dispose: vi.fn() };
}

function setup(extensionAvailable = true) {
  const canvas = new FakeCanvas();
  const loseContext = vi.fn(() => canvas.dispatchEvent(new Event('webglcontextlost')));
  const gl = {
    getContextAttributes: () => ({ preserveDrawingBuffer: false }),
    getExtension: () => (extensionAvailable ? { loseContext } : null),
  } as unknown as NonNullable<ReturnType<typeof createSequenceGl>>;
  const callbacks = {
    onReady: vi.fn(),
    onFailure: vi.fn(),
    onContextLost: vi.fn(),
    onContextRestored: vi.fn(),
    onFrame: vi.fn(),
  } satisfies RendererCallbacks;
  vi.mocked(createSequenceGl).mockReturnValue(gl);
  const host = createInThreadHost(
    canvas as unknown as HTMLCanvasElement,
    { source: { id: 'test' }, durationSec: 10, capture: false },
    callbacks,
  );
  return { canvas, loseContext, callbacks, host };
}

describe('in-thread renderer lifecycle', () => {
  let scene: ReturnType<typeof makeScene>;

  beforeEach(() => {
    scene = makeScene();
    vi.mocked(createScene).mockReset();
    vi.mocked(createScene).mockReturnValue(scene);
    vi.mocked(createSequenceGl).mockReset();
  });

  it('stops the scene before releasing the context once and removes loss listeners', () => {
    const { host, canvas, loseContext, callbacks } = setup();
    host.dispose();
    host.dispose();
    expect(scene.dispose).toHaveBeenCalledTimes(1);
    expect(scene.dispose.mock.invocationCallOrder[0]).toBeLessThan(
      loseContext.mock.invocationCallOrder[0]!,
    );
    expect(loseContext).toHaveBeenCalledTimes(1);
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    expect(callbacks.onContextLost).not.toHaveBeenCalled();
    expect(callbacks.onContextRestored).not.toHaveBeenCalled();
  });

  it('works when WEBGL_lose_context is unavailable', () => {
    const { host, callbacks } = setup(false);
    expect(() => host.dispose()).not.toThrow();
    expect(scene.dispose).toHaveBeenCalledOnce();
    expect(callbacks.onFailure).not.toHaveBeenCalled();
  });

  it('releases the context when scene startup fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    scene.init.mockImplementation(() => {
      throw new Error('bad shader');
    });
    const { host, loseContext, callbacks } = setup();
    expect(scene.dispose).toHaveBeenCalledOnce();
    expect(loseContext).toHaveBeenCalledOnce();
    expect(callbacks.onFailure).toHaveBeenCalledWith({
      kind: 'webgl',
      reason: 'bad shader',
      recoverable: false,
    });
    host.dispose();
    expect(loseContext).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });

  it('releases the context if rebuilding after a loss fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { canvas, host, loseContext, callbacks } = setup();
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    scene.init.mockImplementation(() => {
      throw new Error('restore failed');
    });
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    expect(loseContext).toHaveBeenCalledOnce();
    expect(callbacks.onContextLost).toHaveBeenCalledOnce();
    expect(callbacks.onFailure).toHaveBeenCalledWith({
      kind: 'webgl',
      reason: 'restore failed',
      recoverable: false,
    });
    host.dispose();
    expect(loseContext).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });
});
