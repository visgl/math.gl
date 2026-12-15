// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {initializeTaskWorker} from '@math.gl/tasks';
/** Count task lifetimes within this worker. */
let generation = 0;
await initializeTaskWorker({
  id: 'runner-fixture',
  initialize({offset = 0, gate, failDestroy = false}) {
    generation++;
    // gate[0] releases a gated destroy; gate[1] counts initializations.
    if (gate) Atomics.add(gate, 1, 1);
    return {offset, calls: 0, values: new Float64Array([7, 8]), gate, failDestroy, releasedAtInit: gate ? Atomics.load(gate, 0) : 1};
  },
  async destroy(state) {
    while (state.gate && Atomics.load(state.gate, 0) === 0) {
      await new Promise(resolve => setTimeout(resolve, 5));
    }
    state.values = null;
    if (state.failDestroy) throw new Error('destroy failure');
  },
  async process({reportGeneration, reportInit, value = 0, cached = false, fail = false, delay = 0, callback = false, crash = false}, {factor = 1}, context) {
    if (reportInit) return {generation, releasedAtInit: context.state.releasedAtInit};
    if (reportGeneration) return {generation, calls: context.state.calls, offset: context.state.offset};
    if (crash) {
      setTimeout(() => { throw new Error('fixture worker crashed'); }, 0);
      await new Promise(() => {});
    }
    if (callback) {
      const result = await context.requestHost('double', {value});
      const event = {...result};
      context.emitHost('complete', event);
      event.value = -1;
      return result;
    }
    if (fail) throw new Error('worker failure');
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    context.reportProgress({completed: 1, total: 1});
    context.state.calls++;
    return cached ? {values: context.state.values} : {value: value * factor + context.state.offset, calls: context.state.calls};
  },
  async *processInBatches(inputs, options, context) {
    for await (const {value, port} of inputs) {
      if (port) {
        port.postMessage({value});
        port.close();
      }
      if (options.pattern && !options.pattern.test(String(value))) continue;
      context.state.calls++;
      yield {value: value * options.factor + context.state.offset, calls: context.state.calls};
    }
  }
});
