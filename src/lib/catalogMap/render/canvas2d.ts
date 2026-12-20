// The fallback renderer: the same picture with Canvas 2D, for browsers without WebGL (or without
// instancing). A few hundred arcs a frame is well within budget.
import { discPx } from '../picking';
import { EDGE_COLOR, EDGE_FOCUS_COLOR, KIND_META, MAP_BACKGROUND } from '../style';
import { productionStatusMeta } from '../../status';
import { worldToScreen } from '../camera';

import type { MapModel } from '../model';
import type { MapRenderer, MapScene } from './types';

export function create2dMapRenderer(
  canvas: HTMLCanvasElement,
  model: MapModel,
): MapRenderer | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  return {
    kind: '2d',
    model,
    draw({ camera, view, width, emphasis }: MapScene) {
      const ratio = width / Math.max(view.width, 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = MAP_BACKGROUND;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      ctx.lineCap = 'round';
      model.edges.forEach((edge, e) => {
        const alpha = emphasis.edgeAlpha[e] ?? 0;
        if (alpha < 0.003) return;
        const a = model.nodes[edge.from]!;
        const b = model.nodes[edge.to]!;
        const [ax, ay] = worldToScreen(camera, view, a.x, a.y);
        const [bx, by] = worldToScreen(camera, view, b.x, b.y);
        const lit = (emphasis.edgeFocus[e] ?? 0) > 0;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = lit ? EDGE_FOCUS_COLOR : EDGE_COLOR;
        ctx.lineWidth = lit ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      });

      for (const node of model.nodes) {
        const alpha = emphasis.nodeAlpha[node.index] ?? 0;
        const scale = emphasis.nodeScale[node.index] ?? 0;
        if (alpha < 0.003 || scale <= 0.01) continue;
        const [x, y] = worldToScreen(camera, view, node.x, node.y);
        const r = discPx(node.radius, camera.zoom, scale);
        if (x + r * 2 < 0 || y + r * 2 < 0 || x - r * 2 > view.width || y - r * 2 > view.height) {
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = KIND_META[node.type].color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        const ringAlpha = Math.min(1, Math.max(0, (r - 3) / 2));
        if (node.status && ringAlpha > 0) {
          const gap = Math.max(0.8, r * 0.12);
          const ring = Math.max(1.4, r * 0.22);
          ctx.globalAlpha = alpha * ringAlpha;
          ctx.strokeStyle = productionStatusMeta[node.status].color;
          ctx.lineWidth = ring;
          ctx.beginPath();
          ctx.arc(x, y, r + gap + ring / 2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
    dispose() {},
  };
}
