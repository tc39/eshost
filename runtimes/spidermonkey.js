/* global createIsHTMLDDA, detachArrayBuffer, evaluate, gc, getAbstractModuleSource, newGlobal */
{
  const agent = (function (global) {
    /*
      This Source Code Form is subject to the terms of the Mozilla Public
      License, v. 2.0. If a copy of the MPL was not distributed with this
      file, You can obtain one at http://mozilla.org/MPL/2.0/.

      This agent source is adapted from
      https://github.com/mozilla-firefox/firefox/blob/40a223c3f944b0407bbd951e4147ca959e351afb/js/src/tests/test262-host.js
    */
    var Atomics = global.Atomics;
    var SharedArrayBuffer = global.SharedArrayBuffer;
    var Int32Array = global.Int32Array;
    var setSharedArrayBuffer = global.setSharedArrayBuffer;
    var getSharedArrayBuffer = global.getSharedArrayBuffer;
    var evalInWorker = global.evalInWorker;
    var monotonicNow = global.monotonicNow;

    var hasThreads = "helperThreadCount" in global ? global.helperThreadCount() > 0 : true;
    var hasMailbox =
      typeof setSharedArrayBuffer === "function" && typeof getSharedArrayBuffer === "function";
    var hasEvalInWorker = typeof evalInWorker === "function";
    var shellCode = hasMailbox && hasEvalInWorker;
    var sabTestable = Atomics && SharedArrayBuffer && hasThreads && shellCode;

    // Agents need threads and shared memory, which some shell builds don't have.
    if (!sabTestable) {
      return undefined;
    }

    // The SpiderMonkey implementation uses a designated shared buffer _ia
    // for coordination, and spinlocks for everything except sleeping.

    var _MSG_LOC = 0; // Low bit set: broadcast available; High bits: seq #
    var _ID_LOC = 1; // ID sent with broadcast
    var _ACK_LOC = 2; // Worker increments this to ack that broadcast was received
    var _RDY_LOC = 3; // Worker increments this to ack that worker is up and running
    var _LOCKTXT_LOC = 4; // Writer lock for the text buffer: 0=open, 1=closed
    var _NUMTXT_LOC = 5; // Count of messages in text buffer
    var _NEXT_LOC = 6; // First free location in the buffer
    var _SLEEP_LOC = 7; // Used for sleeping

    var _FIRST = 10; // First location of first message

    var _ia = new Int32Array(new SharedArrayBuffer(65536));
    _ia[_NEXT_LOC] = _FIRST;

    var _worker_prefix =
      // BEGIN WORKER PREFIX
      `if (typeof $262 === 'undefined')
    $262 = {};
$262.agent = (function (global) {
    var ReflectApply = global.Reflect.apply;
    var StringCharCodeAt = global.String.prototype.charCodeAt;
    var {
        add: Atomics_add,
        compareExchange: Atomics_compareExchange,
        load: Atomics_load,
        store: Atomics_store,
        wait: Atomics_wait,
    } = global.Atomics;

    var {getSharedArrayBuffer} = global;

    var _finished = { done: false };

    var _ia = new Int32Array(getSharedArrayBuffer());
    var agent = {
        receiveBroadcast(receiver) {
            var k;
            while (((k = Atomics_load(_ia, ${_MSG_LOC})) & 1) === 0)
                ;
            var received_sab = getSharedArrayBuffer();
            var received_id = Atomics_load(_ia, ${_ID_LOC});
            Atomics_add(_ia, ${_ACK_LOC}, 1);
            while (Atomics_load(_ia, ${_MSG_LOC}) === k)
                ;
            receiver(received_sab, received_id);
            waitForDone(_finished);
        },

        report(msg) {
            while (Atomics_compareExchange(_ia, ${_LOCKTXT_LOC}, 0, 1) === 1)
                ;
            msg = "" + msg;
            var i = _ia[${_NEXT_LOC}];
            _ia[i++] = msg.length;
            for ( let j=0 ; j < msg.length ; j++ )
                _ia[i++] = ReflectApply(StringCharCodeAt, msg, [j]);
            _ia[${_NEXT_LOC}] = i;
            Atomics_add(_ia, ${_NUMTXT_LOC}, 1);
            Atomics_store(_ia, ${_LOCKTXT_LOC}, 0);
        },

        sleep(s) {
            Atomics_wait(_ia, ${_SLEEP_LOC}, 0, s);
        },

        leaving() {
            _finished.done = true;
        },

        monotonicNow: global.monotonicNow,
    };
    Atomics_add(_ia, ${_RDY_LOC}, 1);
    return agent;
})(this);`;
    // END WORKER PREFIX

    var _numWorkers = 0;
    var _numReports = 0;
    var _reportPtr = _FIRST;
    var {
      add: Atomics_add,
      load: Atomics_load,
      store: Atomics_store,
      wait: Atomics_wait,
    } = Atomics;
    var StringFromCharCode = global.String.fromCharCode;

    return {
      start(script) {
        setSharedArrayBuffer(_ia.buffer);
        var oldrdy = Atomics_load(_ia, _RDY_LOC);
        evalInWorker(_worker_prefix + script);
        while (Atomics_load(_ia, _RDY_LOC) === oldrdy);
        _numWorkers++;
      },

      broadcast(sab, id) {
        setSharedArrayBuffer(sab);
        Atomics_store(_ia, _ID_LOC, id);
        Atomics_store(_ia, _ACK_LOC, 0);
        Atomics_add(_ia, _MSG_LOC, 1);
        while (Atomics_load(_ia, _ACK_LOC) < _numWorkers);
        Atomics_add(_ia, _MSG_LOC, 1);
      },

      getReport() {
        if (_numReports === Atomics_load(_ia, _NUMTXT_LOC)) return null;
        var s = "";
        var i = _reportPtr;
        var len = _ia[i++];
        for (let j = 0; j < len; j++) s += StringFromCharCode(_ia[i++]);
        _reportPtr = i;
        _numReports++;
        return s;
      },

      sleep(s) {
        Atomics_wait(_ia, _SLEEP_LOC, 0, s);
      },

      monotonicNow,
    };
  })(globalThis);
  const IsHTMLDDA = createIsHTMLDDA();
  const $262 = {
    /* AbstractModuleSource is added below */
    createRealm() {
      const realm = newGlobal();
      realm.eval(this.source);
      realm.$262.source = this.source;
      return realm.$262;
    },
    detachArrayBuffer,
    evalScript: evaluate,
    gc,
    global: globalThis,
    IsHTMLDDA,
    agent,
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  // getAbstractModuleSource returns undefined unless source phase imports are enabled.
  const AbstractModuleSource = getAbstractModuleSource();
  if (AbstractModuleSource !== undefined) {
    $262.AbstractModuleSource = AbstractModuleSource;
  }

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/mozilla-firefox/firefox/blob/40a223c3f944b0407bbd951e4147ca959e351afb/js/src/shell/js.cpp#L10099-L10101
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
