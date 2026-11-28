import { PieChart } from 'echarts/charts';
import { GraphicComponent, TooltipComponent } from 'echarts/components';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { describe, expect, it, vi } from 'vitest';

import { registerECharts } from '../registerECharts';

vi.mock('echarts/core', () => ({ use: vi.fn() }));

describe('registerECharts', () => {
  it('registers only the chart parts the app draws with', () => {
    registerECharts();

    expect(use).toHaveBeenCalledWith([PieChart, TooltipComponent, GraphicComponent, CanvasRenderer]);
  });
});
