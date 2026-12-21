/* ============================================================================
 * qr-lite.js — 零依赖标准 QR Code 编码器（ISO/IEC 18004, Byte Mode, EC-M）
 * 用于离线在 Canvas 上绘制真实可扫码的「智辨校园」入口二维码（支持长辈防骗卡 & 防骗提醒图）
 * ============================================================================ */
(function (root) {
  'use strict';

  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function polyMul(p, q) {
    var r = new Array(p.length + q.length - 1);
    for (var i = 0; i < r.length; i++) r[i] = 0;
    for (var a = 0; a < p.length; a++) {
      for (var b = 0; b < q.length; b++) {
        r[a + b] ^= gfMul(p[a], q[b]);
      }
    }
    return r;
  }

  function rsGenerator(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      poly = polyMul(poly, [1, GF_EXP[i]]);
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var msg = data.slice();
    for (var z = 0; z < ecLen; z++) msg.push(0);
    for (var i = 0; i < data.length; i++) {
      var coef = msg[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return msg.slice(data.length);
  }

  /* Version 1..10, Error Correction Level M: [totalCodewords, ecPerBlock, blocksG1, dataG1, blocksG2, dataG2, alignPos] */
  var VER_M = {
    1:  [26,  10, 1, 16, 0, 0,  []],
    2:  [44,  16, 1, 28, 0, 0,  [6, 18]],
    3:  [70,  26, 1, 44, 0, 0,  [6, 22]],
    4:  [100, 18, 2, 32, 0, 0,  [6, 26]],
    5:  [134, 24, 2, 43, 0, 0,  [6, 30]],
    6:  [172, 16, 4, 27, 0, 0,  [6, 34]],
    7:  [196, 18, 4, 31, 0, 0,  [6, 22, 38]],
    8:  [242, 22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [292, 22, 3, 36, 2, 37, [6, 26, 46]],
    10: [346, 26, 4, 43, 1, 44, [6, 28, 50]]
  };

  function utf8Bytes(str) {
    var s = String(str || '');
    if (typeof TextEncoder !== 'undefined') {
      return Array.prototype.slice.call(new TextEncoder().encode(s));
    }
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var info = VER_M[v];
      var dataCap = info[2] * info[3] + info[4] * info[5];
      var countBits = v < 10 ? 8 : 16;
      var neededBits = 4 + countBits + byteLen * 8;
      if (Math.ceil(neededBits / 8) <= dataCap) return v;
    }
    return 10;
  }

  function makeCodewords(bytes, version) {
    var info = VER_M[version];
    var ecLen = info[1];
    var g1Count = info[2], g1Data = info[3];
    var g2Count = info[4], g2Data = info[5];
    var dataCap = g1Count * g1Data + g2Count * g2Data;

    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }

    pushBits(0x4, 4); /* Byte mode */
    pushBits(bytes.length, version < 10 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var capBits = dataCap * 8;
    var term = Math.min(4, capBits - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var k = 0; k < bits.length; k += 8) {
      var b = 0;
      for (var m = 0; m < 8; m++) b = (b << 1) | bits[k + m];
      data.push(b);
    }
    var padToggle = true;
    while (data.length < dataCap) {
      data.push(padToggle ? 0xec : 0x11);
      padToggle = !padToggle;
    }

    var blocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var b1 = 0; b1 < g1Count; b1++) {
      var blk1 = data.slice(offset, offset + g1Data);
      offset += g1Data;
      blocks.push(blk1);
      ecBlocks.push(rsRemainder(blk1, ecLen));
    }
    for (var b2 = 0; b2 < g2Count; b2++) {
      var blk2 = data.slice(offset, offset + g2Data);
      offset += g2Data;
      blocks.push(blk2);
      ecBlocks.push(rsRemainder(blk2, ecLen));
    }

    var result = [];
    var maxDataLen = Math.max(g1Data, g2Data);
    for (var c = 0; c < maxDataLen; c++) {
      for (var bi = 0; bi < blocks.length; bi++) {
        if (c < blocks[bi].length) result.push(blocks[bi][c]);
      }
    }
    for (var e = 0; e < ecLen; e++) {
      for (var ei = 0; ei < ecBlocks.length; ei++) {
        result.push(ecBlocks[ei][e]);
      }
    }
    return result;
  }

  function formatBits(maskId) {
    /* EC Level M = 00 */
    var data = (0x0 << 3) | (maskId & 7);
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function versionBits(v) {
    var rem = v;
    for (var i = 0; i < 12; i++) rem = (rem << 1) ^ (((rem >> 11) & 1) * 0x1f25);
    return (v << 12) | rem;
  }

  function buildMatrix(version, codewords) {
    var size = version * 4 + 17;
    var mod = [];
    var isFunc = [];
    for (var r = 0; r < size; r++) {
      mod.push(new Array(size));
      isFunc.push(new Array(size));
    }

    function setFunc(r, c, dark) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mod[r][c] = dark ? 1 : 0;
      isFunc[r][c] = true;
    }

    function drawFinder(tr, tc) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var r = tr + dr, c = tc + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          var dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          var dark = dist !== 2 && dist !== 4;
          setFunc(r, c, dark);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (var i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    var aligns = VER_M[version][6];
    for (var ai = 0; ai < aligns.length; ai++) {
      for (var aj = 0; aj < aligns.length; aj++) {
        var ar = aligns[ai], ac = aligns[aj];
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
        for (var dr2 = -2; dr2 <= 2; dr2++) {
          for (var dc2 = -2; dc2 <= 2; dc2++) {
            setFunc(ar + dr2, ac + dc2, Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1);
          }
        }
      }
    }

    /* Reserve format info areas */
    for (var fi = 0; fi <= 8; fi++) {
      if (!isFunc[8][fi]) setFunc(8, fi, false);
      if (!isFunc[fi][8]) setFunc(fi, 8, false);
    }
    for (var fi2 = 0; fi2 < 8; fi2++) {
      setFunc(8, size - 1 - fi2, false);
      setFunc(size - 1 - fi2, 8, false);
    }
    setFunc(size - 8, 8, true); /* dark module */

    /* Version info for >= 7 */
    if (version >= 7) {
      var vbits = versionBits(version);
      for (var vi = 0; vi < 18; vi++) {
        var bit = ((vbits >> vi) & 1) !== 0;
        var vr = Math.floor(vi / 3);
        var vc = size - 11 + (vi % 3);
        setFunc(vr, vc, bit);
        setFunc(vc, vr, bit);
      }
    }

    /* Place data bits */
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var upward = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < size; step++) {
        var row = upward ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc = col - dx;
          if (!isFunc[row][cc]) {
            var bitVal = 0;
            if (bitIdx < totalBits) {
              bitVal = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            mod[row][cc] = bitVal;
          }
        }
      }
      upward = !upward;
    }

    /* Apply mask 0..7 and choose lowest penalty */
    var maskFns = [
      function (r, c) { return (r + c) % 2 === 0; },
      function (r)    { return r % 2 === 0; },
      function (r, c) { return c % 3 === 0; },
      function (r, c) { return (r + c) % 3 === 0; },
      function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
      function (r, c) { return ((r * c) % 2) + ((r * c) % 3) === 0; },
      function (r, c) { return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; },
      function (r, c) { return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; }
    ];

    function applyMask(maskId) {
      var m = [];
      for (var rr = 0; rr < size; rr++) {
        m.push(mod[rr].slice());
        for (var cc2 = 0; cc2 < size; cc2++) {
          if (!isFunc[rr][cc2] && maskFns[maskId](rr, cc2)) m[rr][cc2] ^= 1;
        }
      }
      var fb = formatBits(maskId);
      for (var i = 0; i <= 5; i++) m[8][i] = (fb >> (14 - i)) & 1;
      m[8][7] = (fb >> 8) & 1;
      m[8][8] = (fb >> 7) & 1;
      m[7][8] = (fb >> 6) & 1;
      for (var j = 9; j < 15; j++) m[14 - j][8] = (fb >> (14 - j)) & 1;
      for (var k = 0; k < 8; k++) m[8][size - 1 - k] = (fb >> k) & 1;
      for (var l = 8; l < 15; l++) m[size - 15 + l][8] = (fb >> l) & 1;
      return m;
    }

    function penalty(m) {
      var score = 0, dark = 0;
      for (var rr = 0; rr < size; rr++) {
        var runR = 1, runC = 1;
        for (var cc2 = 0; cc2 < size; cc2++) {
          if (m[rr][cc2]) dark++;
          if (cc2 > 0) {
            if (m[rr][cc2] === m[rr][cc2 - 1]) runR++;
            else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
            if (m[cc2][rr] === m[cc2 - 1][rr]) runC++;
            else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
          }
          if (rr < size - 1 && cc2 < size - 1) {
            var v0 = m[rr][cc2];
            if (v0 === m[rr][cc2 + 1] && v0 === m[rr + 1][cc2] && v0 === m[rr + 1][cc2 + 1]) score += 3;
          }
        }
        if (runR >= 5) score += 3 + (runR - 5);
        if (runC >= 5) score += 3 + (runC - 5);
      }
      var pct = Math.abs(Math.round((dark * 100) / (size * size)) - 50);
      score += Math.floor(pct / 5) * 10;
      return score;
    }

    var bestMat = null, bestScore = Infinity;
    for (var mid = 0; mid < 8; mid++) {
      var cand = applyMask(mid);
      var sc = penalty(cand);
      if (sc < bestScore) { bestScore = sc; bestMat = cand; }
    }
    return bestMat;
  }

  function encode(text) {
    var bytes = utf8Bytes(text);
    var version = pickVersion(bytes.length);
    var codewords = makeCodewords(bytes, version);
    return buildMatrix(version, codewords);
  }

  function draw(ctx, text, x, y, size, fg, bg) {
    if (!ctx) return;
    var mat = encode(text);
    var n = mat.length;
    var quiet = 2;
    var total = n + quiet * 2;
    var cell = size / total;
    ctx.save();
    ctx.fillStyle = bg || '#ffffff';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = fg || '#111111';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect(
            Math.floor(x + (c + quiet) * cell),
            Math.floor(y + (r + quiet) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
    ctx.restore();
  }

  root.JianZhenQR = { encode: encode, draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
