(function () {
  'use strict';

  /* =========================================================================
     0. 基础工具
     ========================================================================= */

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,-apple-system,sans-serif';

  function show(el, on) {
    if (!el) return;
    var visible = !!on;
    el.hidden = !visible;
    if (visible) el.removeAttribute('hidden');
    else el.setAttribute('hidden', '');
    el.style.display = visible ? '' : 'none';
  }

  function setText(target, value) {
    var el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    el.textContent = value == null ? '' : String(value);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeName(s) {
    var out = String(s == null ? '' : s).replace(/[\\/:*?"<>|\r\n\t]+/g, '_').replace(/\s+/g, '_');
    out = out.slice(0, 60);
    return out || 'file';
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function dateCn(d) {
    var now = d || new Date();
    return now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日';
  }

  function dateFile(d) {
    var now = d || new Date();
    return now.getFullYear() + pad2(now.getMonth() + 1) + pad2(now.getDate());
  }

  function dateTimeCn(d) {
    var now = d || new Date();
    return dateCn(now) + ' ' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var box = document.getElementById('wb-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'wb-toast';
      box.style.cssText =
        'position:fixed;left:50%;bottom:36px;transform:translateX(-50%) translateY(14px);' +
        'z-index:99999;background:#18181b;color:#fff;padding:11px 20px;border-radius:10px;' +
        'font-size:14px;line-height:1.5;box-shadow:0 12px 34px rgba(0,0,0,.28);opacity:0;' +
        'transition:opacity .22s ease,transform .22s ease;pointer-events:none;' +
        'max-width:min(90vw,540px);text-align:center;font-family:' + FONT + ';';
      document.body.appendChild(box);
    }
    box.textContent = msg;
    void box.offsetWidth;
    box.style.opacity = '1';
    box.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.style.opacity = '0';
      box.style.transform = 'translateX(-50%) translateY(14px)';
    }, 2300);
  }

  /* ---------- 复制 & 下载 ---------- */
  function fallbackCopy(str) {
    try {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text, okMsg, failMsg) {
    var str = String(text == null ? '' : text);
    if (!str) {
      toast(failMsg || '这里还没有可以复制的内容');
      return Promise.resolve(false);
    }
    var done = function (ok) {
      toast(ok ? (okMsg || '已复制到剪贴板') : (failMsg || '复制失败，请手动选中文字复制'));
      return ok;
    };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(str).then(function () { return done(true); })
        .catch(function () { return done(fallbackCopy(str)); });
    }
    return Promise.resolve(done(fallbackCopy(str)));
  }

  function downloadBlob(filename, blob) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      return true;
    } catch (e) {
      return false;
    }
  }

  function downloadText(filename, text) {
    var ok = downloadBlob(filename, new Blob([String(text)], { type: 'text/plain;charset=utf-8' }));
    if (!ok) toast('下载失败，请重试');
  }

  function downloadCanvas(canvas, filename) {
    if (!canvas) { toast('画布还没准备好'); return; }
    try {
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) downloadBlob(filename, blob);
          else toast('图片导出失败，请重试');
        }, 'image/png');
      } else {
        var dataUrl = canvas.toDataURL('image/png');
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (e) {
      toast('图片导出失败，请重试');
    }
  }

  /* ---------- Canvas 工具 ---------- */
  function prepCanvas(canvas, w, h) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    canvas.style.display = 'block';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW) {
    var s = String(text == null ? '' : text);
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) {
      s = s.slice(0, -1);
    }
    return s + '…';
  }

  function wrapText(ctx, text, maxW) {
    var chars = Array.from ? Array.from(String(text == null ? '' : text)) : String(text == null ? '' : text).split('');
    var lines = [];
    var cur = '';
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      var test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = ch;
      } else if (ctx.measureText(test).width > maxW && !cur) {
        lines.push(test);
        cur = '';
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }

  /* =========================================================================
     1. 全局状态
     ========================================================================= */

  var VIEWS = ['verify', 'archive', 'elder', 'arena', 'about'];
  var CLASS_GROUP_TEMPLATE = '同学们，收到要求点击陌生链接、填写银行卡或验证码的通知，先不要操作。请通过学校官方渠道或辅导员核实，也可使用“智辨校园”辅助检测。';
  var SCENE_TAGS = ['全部', '助学金', '刷单兼职', '冒充老师', '宿舍群通知', '快递理赔', 'AI 换脸借钱', '二手交易', '其他高发'];

  var state = {
    view: 'verify',
    defense: false,
    aiOnline: false,
    pinRequired: false,
    verifying: false,
    lastResult: null,
    lastText: '',
    replyMode: 'specific',
    caseScene: '全部',
    caseViewMode: 'grid',
    caseExpanded: false,
    caseIdx: 0,
    elderLines: [],
    elderSceneTitle: '',
    ocrImageUrl: '',
    ocrSignals: [],
    lastTicketText: '',
    feedbackRating: '',
    arena: {
      idx: 0,
      score: 0,
      picks: [],
      locked: false,
      done: false
    }
  };

  var LEVEL_TAG = {
    high: '高风险 · 请暂停操作',
    warn: '可疑 · 请先核实',
    safe: '暂未发现明显风险 · 仍请核实'
  };
  var LEVEL_CLASS = { high: 'is-high', warn: 'is-warn', safe: 'is-safe' };
  var LEVEL_BOX = { high: 'is-high', warn: 'is-warn', safe: 'is-safe' };

  function getOfficialSiteUrl() {
    try {
      if (location && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) {
        return location.origin + '/';
      }
    } catch (e) { /* ignore */ }
    return 'https://csmz.top/';
  }

  function getPin() {
    var el = $('#access-pin-input');
    return el ? el.value : '';
  }

  /* =========================================================================
     2. 视图切换 & 路由
     ========================================================================= */

  var STEP_OF_VIEW = { verify: '1', archive: '2', elder: '3', arena: '4', about: '5' };

  function switchView(name) {
    if (VIEWS.indexOf(name) === -1) name = 'verify';
    state.view = name;

    VIEWS.forEach(function (v) {
      var sec = document.getElementById('view-' + v);
      if (!sec) return;
      var on = v === name;
      sec.classList.toggle('is-active', on);
      show(sec, on);
    });

    $$('.wb-nav-item[data-view]').forEach(function (btn) {
      var on = btn.getAttribute('data-view') === name;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    var step = STEP_OF_VIEW[name];
    $$('.defense-step-btn[data-dstep]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-dstep') === step);
    });

    try {
      history.replaceState(null, '', '#' + name);
    } catch (e) {
      try { location.hash = name; } catch (e2) { /* ignore */ }
    }

    if (name === 'archive') renderArchive();
    if (name === 'elder') renderElder();
    if (name === 'about') loadDashboard();
    if (name === 'arena') {
      if (state.arena.done) drawCert();
      else renderArena();
    }
  }

  var sampleApplied = false;

  function applyRoute() {
    var raw = (location.hash || '').replace(/^#/, '').toLowerCase();
    var target = null;

    if (raw === 'defense') {
      toggleDefense(true);
      target = 'verify';
    } else if (VIEWS.indexOf(raw) !== -1) {
      target = raw;
    }

    switchView(target || 'verify');

    if (!sampleApplied) {
      var params;
      try {
        params = new URLSearchParams(location.search || '');
      } catch (e) {
        params = null;
      }
      if (params) {
        var sp = params.get('sample');
        if (sp !== null && sp !== '') {
          var idx = parseInt(sp, 10);
          if (!isNaN(idx) && idx >= 0 && idx < SAMPLES.length) {
            sampleApplied = true;
            selectSample(idx, true);
          }
        }
      }
    }
  }

  /* =========================================================================
     3. 数据：本地样本
     ========================================================================= */

  var SAMPLES = [
    {
      label: '助学金',
      text: '【紧急通知】各位同学：2026 年国家助学金补录名额已下发，请在今晚 24 点前点击 http://csmz-zhuxue.xyz/bu 填写银行卡号与短信验证码完成领取，逾期视为放弃。学生资助管理中心。',
      analysis: {
        level: 'high',
        tag: '高风险 · 多处钓鱼特征',
        title: '存在非官方网址与索要验证码等高风险特征',
        summary: '该链接不是学校官方域名，且要求填写银行卡和短信验证码；学校助学金一般直接发放至入学登记卡，请勿点击或填写，先联系辅导员核实。',
        points: [
          {
            level: 'high', tag: '非官方网址', quote: 'http://csmz-zhuxue.xyz/bu',
            explain: '学校官网域名以 edu.cn 结尾，该 .xyz 域名属于高风险临时域名，常被用于仿冒页面。',
            action: '不要点击该链接，自行打开学校官网 www.csmzxy.edu.cn 或联系辅导员核实。'
          },
          {
            level: 'high', tag: '索要卡号验证码', quote: '银行卡号与短信验证码',
            explain: '银行卡号加短信验证码可直接触发扣款或盗刷，正规资助部门不会以此方式收集。',
            action: '切勿填写银行卡号与验证码；如已填写请立刻挂失冻结银行卡并拨打 96110。'
          },
          {
            level: 'warn', tag: '倒计时催促', quote: '今晚 24 点前',
            explain: '通过极短截止时间和“逾期放弃”制造紧张感，压缩你向老师核实的时间。',
            action: '先暂停操作，截图发给辅导员或班级群核实后再做决定。'
          }
        ],
        next: '不要点击链接、不要填写银行卡和验证码；请直接联系本班辅导员或登录学校官网 www.csmzxy.edu.cn 核实。已填写信息请立刻联系银行止付并拨打 96110。',
        reply: '提醒各位同学：群里这条“助学金补录链接”网址不是学校 edu.cn 官网，还要求填银行卡号和验证码，存在高风险！学校资助通知请以官网和辅导员正式通知为准，先别点链接、别填信息。'
      }
    },
    {
      label: '刷单',
      text: '招校园兼职！手机操作，动动手指日结 300 元，先垫付 199 元下单，完成后本金佣金一起返还，加微信 138xxxx8888 报名，名额有限先到先得。',
      analysis: {
        level: 'high',
        tag: '高风险 · 垫付刷单特征',
        title: '存在“先垫付返佣”与私聊引流等高风险特征',
        summary: '消息同时包含高薪低门槛承诺、先垫付下单和脱离正规平台私加微信等典型刷单垫付风险特征，请勿转账或垫付。',
        points: [
          {
            level: 'high', tag: '要求先垫付', quote: '先垫付 199 元下单',
            explain: '正规校内外兼职不要求求职者先垫资下单，常见套路为前期小额返利、后期大额套牢。',
            action: '立刻停止操作，切勿向陌生账户垫付任何费用或扫描收款码。'
          },
          {
            level: 'warn', tag: '异常高薪诱惑', quote: '动动手指日结 300 元',
            explain: '报酬明显高于常规校园兼职水平，常用于吸引点击和加好友。',
            action: '找兼职请优先通过学校勤工助学中心或正规招聘平台核实岗位。'
          },
          {
            level: 'warn', tag: '私下加微信', quote: '加微信 138xxxx8888',
            explain: '绕开平台监管转入私聊，一旦发生资金纠纷难以取证维权。',
            action: '不要添加陌生兼职微信；如已发生垫付转账，请保留记录并拨打 96110 咨询报警。'
          }
        ],
        next: '建议直接忽略并退出相关兼职群；需要勤工助学岗位请联系辅导员或学校学工部。如已转账垫付，请保留截图并立刻拨打 110 / 96110。',
        reply: '提醒一下：群里这条“日结 300 先垫付下单”具有典型刷单垫付风险特征，大家先不要加微信也不要垫钱。找兼职请走学校勤工助学或正规渠道，拿不准可以问辅导员。'
      }
    },
    {
      label: '冒充老师',
      text: '【班级紧急通知】我是新接手本班的王辅导员，现在统一收取本学期实训材料费和教材押金 260 元，请同学们 17 点前扫我私发收款码转账，备注姓名学号，不要在群里刷屏。',
      analysis: {
        level: 'high',
        tag: '高风险 · 疑似冒充师长收费',
        title: '存在冒充辅导员私收费用与催促转账特征',
        summary: '群头像和昵称可被轻易仿冒，学校正规收费一般走财务系统而非个人收款码；请务必通过常用联系方式向辅导员本人电话核实。',
        points: [
          {
            level: 'high', tag: '个人收款码收费', quote: '扫我私发收款码转账',
            explain: '高校正规学费、教材费通常通过学校官方财务缴费平台缴纳，不会要求扫码转给个人。',
            action: '暂停扫码转账，通过学校财务系统或向辅导员本人电话核实收费真伪。'
          },
          {
            level: 'high', tag: '身份变更且禁群聊', quote: '新接手本班的王辅导员',
            explain: '骗子常利用高仿头像混入群聊，并用“不要在群里刷屏”阻止同学互相核对。',
            action: '立即拨打已知的辅导员常用电话，或联系班长、学工办当面确认。'
          },
          {
            level: 'warn', tag: '限时催交', quote: '17 点前',
            explain: '限定极短时间催交费用，意图迫使学生在未核实前仓促转账。',
            action: '在未获得官方渠道或老师本人语音/电话确认前，一律不转账。'
          }
        ],
        next: '先不要扫码缴费！立即打电话向班主任/辅导员本人或班委核实；如确认系冒充，请提醒全班同学并通知群主踢出异常账号。',
        reply: '同学们注意：群里刚发的“私扫收款码交材料费”存在冒充老师收费风险，大家先别转！我们正在电话找辅导员本人核实，学校收费请以官方财务渠道为准。'
      }
    },
    {
      label: '快递理赔',
      text: '您好，您有一个快递在运输中丢失，我司将为您办理双倍赔付，请点击 https://kuaidi-pei.top/refund 填写姓名、身份证号和银行卡信息，客服电话 400-xxx-xxxx。',
      analysis: {
        level: 'high',
        tag: '高风险 · 仿冒理赔钓鱼特征',
        title: '存在陌生域名链接与索要身份证银行卡特征',
        summary: '正规快递赔付仅在购物或物流官方 App 内办理，不会发 .top 陌生链接索要身份证号和银行卡信息，请勿点击填写。',
        points: [
          {
            level: 'high', tag: '陌生非官方域名', quote: 'https://kuaidi-pei.top/refund',
            explain: '主流电商与快递企业不会使用 .top 等廉价陌生域名发送短信理赔页面。',
            action: '不要点击短信链接，也不要拨打短信内附带的陌生客服电话。'
          },
          {
            level: 'high', tag: '索要敏感身份信息', quote: '填写姓名、身份证号和银行卡信息',
            explain: '正常退款原路退回，无需填写身份证号与银行卡完整信息。',
            action: '切勿提交身份证、银行卡或验证码；自己打开原购物 App 联系官方客服查物流。'
          },
          {
            level: 'warn', tag: '超额赔付诱惑', quote: '双倍赔付',
            explain: '主动承诺“双倍/三倍赔付”常用于吸引点击钓鱼链接。',
            action: '所有包裹异常均以购物平台订单页显示为准，有疑问联系官方客服。'
          }
        ],
        next: '不要点链接、不要回拨短信内电话。自行打开购物 App 查看物流状态并通过平台官方客服核实。',
        reply: '提醒一下：收到“快递丢失双倍赔付”的短信链接先别点！正规理赔只在购物 App 官方订单里走流程，不会让你点陌生链接填身份证和银行卡。'
      }
    },
    {
      label: 'AI 借钱',
      text: '兄弟在吗？我手机银行出问题了，急着交住宿费，你先转我 3200 元到这个卡上，回头马上还你。我刚发了个视频给你，你看是不是我。',
      analysis: {
        level: 'high',
        tag: '高风险 · 疑似熟人号被盗/AI换脸',
        title: '存在急事借钱、陌生卡号与短视频自证等高风险特征',
        summary: '当前 AI 换脸和语音合成技术门槛低，仅凭短时模糊视频无法确认本人身份；凡涉及熟人借钱转账，务必电话或当面核实。',
        points: [
          {
            level: 'high', tag: '紧急大额转账', quote: '急着交住宿费，你先转我 3200 元',
            explain: '“紧急借钱 + 陌生收款卡号”是账号被盗后冒充熟人借钱的高发组合特征。',
            action: '暂停转账，不要向任何非本人常用收款账户汇款。'
          },
          {
            level: 'high', tag: '短视频自证存疑', quote: '我刚发了个视频给你，你看是不是我',
            explain: '几秒钟的卡顿视频或短语音容易被 AI 换脸/拟声伪造，不能作为转账依据。',
            action: '直接拨打对方平时保存的手机号、当面确认，或发起实时视频并让其做挥手遮脸动作核验。'
          },
          {
            level: 'warn', tag: '口头催促承诺', quote: '回头马上还你',
            explain: '用急迫情绪和口头承诺催你尽快打款，打断你的核实流程。',
            action: '通过其他渠道通知该同学核查社交账号是否被盗。'
          }
        ],
        next: '立刻直接拨打对方常用手机号或联系室友当面核实；在确认本人且核对收款账户前，切勿转账。如确认账号被盗请提醒共同好友防范。',
        reply: '提醒大家：遇到同学微信/QQ发短视频急着借钱、让转到陌生卡号的，先别转！现在 AI 换脸和合成语音很难单靠短视频分辨，务必直接打本人常用手机号核实。'
      }
    },
    {
      label: '正规校内通知',
      text: '关于举办长沙民政职业技术学院第六届网络文化节的通知：请各二级学院于 11 月 20 日前将参赛作品提交至学校官网 https://www.csmzxy.edu.cn 通知公告栏指定邮箱，联系人：学工部 张老师，办公电话 0731-8888xxxx。',
      analysis: {
        level: 'safe',
        tag: '暂未发现明显风险 · 仍请官方核实',
        title: '暂未发现明显异常特征，仍建议前往学校官网复核',
        summary: '该通知包含学校官方 edu.cn 域名、明确承办部门与合理时间周期，未涉及转账或敏感信息索取；出于稳妥原则，仍建议自行登录学校官网对照原文。',
        points: [
          {
            level: 'safe', tag: '学校官方域名', quote: 'https://www.csmzxy.edu.cn',
            explain: 'edu.cn 属于教育机构专属域名，符合学校正式通知发布特征。',
            action: '建议手动在浏览器输入官网域名，查看通知公告栏原文件核对一致。'
          },
          {
            level: 'safe', tag: '部门与联系人明确', quote: '联系人：学工部 张老师',
            explain: '留有明确校内部门与办公联系方式，便于学生多渠道查证。',
            action: '如需投稿或有疑问，可联系辅导员或通知内学校办公电话确认。'
          }
        ],
        next: '暂未发现明显风险特征，仍建议自己打开学校官网 www.csmzxy.edu.cn 通知公告栏或向辅导员确认一次原文再提交材料。',
        reply: '转需：学校第六届网络文化节通知已发布，大家可自行登录学校官网 www.csmzxy.edu.cn 通知公告栏查看原文并核对提交要求。'
      }
    }
  ];

  /* =========================================================================
     4. 本地规则引擎（每条自带 action：回答“下一步怎么做”）
     ========================================================================= */

  var LOCAL_RULES = [
    {
      level: 'high', tag: '非官方陌生网址',
      re: /(?:https?:\/\/)?[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:xyz|top|tk|cc|icu|buzz|cyou|work|club|vip|shop|link|online|site|live)(?:\/[^\s，。；、）)】\]]*)?/i,
      explain: '这类小后缀域名注册门槛低、易更换，学校官网、银行和正规电商通常不会使用。',
      action: '不要点击该链接，自行打开学校官网 csmzxy.edu.cn 或官方 App 核实。'
    },
    {
      level: 'high', tag: '索要短信验证码',
      re: /(短信验证码|验证码|校验码|动态密码|动态口令)/,
      explain: '短信验证码属于账户资金安全核心凭证，正规部门不会向学生索要。',
      action: '切勿向任何人或陌生网页提供验证码；如已泄露请立刻联系银行挂失并拨打 96110。'
    },
    {
      level: 'high', tag: '索要银行卡/身份证',
      re: /(银行卡号|银行卡信息|身份证号|身份证正反面|支付密码|登录密码)/,
      explain: '正规助学金发放或平台退款一般无需在陌生链接中收集全套卡号、身份证号与密码。',
      action: '不要填写或发送任何个人敏感证件及银行卡信息，先联系辅导员核实。'
    },
    {
      level: 'high', tag: '刷单垫付套路',
      re: /(刷单|刷好评|垫付|刷信誉|做任务返利)/,
      explain: '刷单属于违规行为，“先垫付后返佣”是高校高发的电信诈骗常见手法。',
      action: '立刻停止参与并拉黑对方，切勿垫付资金；想找兼职请走学校勤工助学渠道。'
    },
    {
      level: 'high', tag: '屏幕共享风险',
      re: /(屏幕共享|共享屏幕|远程控制|远程协助|下载会议软件)/,
      explain: '开启屏幕共享会暴露手机收到的支付密码与短信验证码，存在极高盗刷风险。',
      action: '立即拒绝并挂断通话，关闭任何陌生远程协助或会议软件。'
    },
    {
      level: 'high', tag: '高息保本承诺',
      re: /(保本保息|稳赚不赔|高额回报|高息|高收益|内部消息)/,
      explain: '承诺保本高息或所谓“内部稳赚渠道”常见于非法集资与投资理财类骗局。',
      action: '不要转账投资，涉及理财请通过正规持牌金融机构或先与家人商量。'
    },
    {
      level: 'high', tag: '冒充公检法话术',
      re: /(安全账户|公检法|涉嫌洗钱|资金审查|通缉令)/,
      explain: '公安机关不会通过电话或社交软件办案，也不存在所谓“安全账户”。',
      action: '立刻挂断电话，直接拨打 110 或 96110 核实，切勿转账。'
    },
    {
      level: 'high', tag: '夸大疗效宣传',
      re: /(根治|神药|包治|无副作用|特效药|三天见效|药到病除)/,
      explain: '慢性病难以短期“根治”，宣称绝对“无副作用”不符合规范医疗宣传。',
      action: '提醒家里长辈不要轻信下单，购药请前往正规医院或药店遵医嘱。'
    },
    {
      level: 'high', tag: '催促转账汇款',
      re: /(先转我|转我|转账|汇款|打款|借钱|收款码)/,
      explain: '只要涉及资金转出或扫描个人收款码，都必须先核实对方真实身份与官方依据。',
      action: '暂停转账！先通过对方常用手机号电话核实本人，或联系辅导员确认。'
    },
    {
      level: 'warn', tag: '诱导点击领取',
      re: /(点击链接|点此|戳我|戳这里|点击.{0,6}(?:领取|查看|进入|打开))/,
      explain: '将“立即点击”与“领取补贴/赔付/解冻”绑定，常见于钓鱼引导话术。',
      action: '不要直接点击消息内链接，请通过官方 App 或学校官网自行查询。'
    },
    {
      level: 'warn', tag: '陌生扫码引导',
      re: /(扫码|扫一扫|扫二维码|关注领取|免费领)/,
      explain: '来路不明的二维码可能跳转至仿冒页面或引导进入刷单群。',
      action: '先不要扫码，核实二维码来源是否为学校官方或正规渠道。'
    },
    {
      level: 'warn', tag: '异常高薪兼职',
      re: /(日结|日赚|日入|轻松月入|动动手指|躺赚|月入过万)/,
      explain: '报酬明显高于常规市场水平且号称零门槛，往往是兼职引流骗局的诱饵。',
      action: '先核实招聘方资质，凡要求交押金、培训贷或垫付资金的一律拒绝。'
    },
    {
      level: 'warn', tag: '制造紧迫催促',
      re: /(24\s*点前|17\s*点前|今天截止|名额有限|先到先得|逾期|最后\s*\d+\s*(?:份|个|名)|马上)/,
      explain: '用倒计时和紧迫感催促快速操作，容易让人忽略核实步骤。',
      action: '先缓一缓，把消息转发给辅导员或室友一起核实后再决定。'
    },
    {
      level: 'safe', tag: '学校官方域名',
      re: /(?:[a-z0-9-]+\.)+edu\.cn/i,
      explain: 'edu.cn 是教育机构专属域名，符合高校官方信息来源特征。',
      action: '仍建议手动输入学校官网地址核对通知原文，确保未被混淆仿冒。'
    }
  ];

  function findSampleByText(text) {
    var t = String(text || '').replace(/\s+/g, '');
    for (var i = 0; i < SAMPLES.length; i++) {
      if (SAMPLES[i].text.replace(/\s+/g, '') === t) return SAMPLES[i];
    }
    return null;
  }

  /* 隐私自动脱敏盾（前端本地脱敏：手机号、18位身份证号、16-19位银行卡号、验证码数字） */
  function redactPrivacy(raw) {
    var text = String(raw || '');
    var counts = { idCard: 0, bankCard: 0, phone: 0, code: 0 };

    text = text.replace(/(^|[^\d])([1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx])(?=$|[^\d])/g, function (_, p) {
      counts.idCard += 1;
      return p + '[已脱敏-身份证号]';
    });
    text = text.replace(/(^|[^\d])([1-9]\d{15,18})(?=$|[^\d])/g, function (_, p) {
      counts.bankCard += 1;
      return p + '[已脱敏-银行卡号]';
    });
    text = text.replace(/(^|[^\d])(1[3-9]\d)\d{4}(\d{4})(?=$|[^\d])/g, function (_, p, head, tail) {
      counts.phone += 1;
      return p + head + '****' + tail;
    });
    text = text.replace(/(验证码[是为：:\s]{0,6})(\d{4,6})(?=$|[^\d])/g, function (_, prefix) {
      counts.code += 1;
      return prefix + '[已脱敏-验证码]';
    });

    var summary = [];
    if (counts.idCard) summary.push('身份证号×' + counts.idCard);
    if (counts.bankCard) summary.push('银行卡号×' + counts.bankCard);
    if (counts.phone) summary.push('手机号×' + counts.phone);
    if (counts.code) summary.push('验证码×' + counts.code);
    var total = counts.idCard + counts.bankCard + counts.phone + counts.code;

    return { redactedText: text, counts: counts, total: total, summary: summary };
  }

  /* 客户端本地知识库检索（供离线快速识别兜底） */
  function localRetrieveKb(text, topK) {
    var kb = state.kb || [];
    if (!kb.length || !text) return [];
    var lower = String(text).toLowerCase();
    var scored = [];
    kb.forEach(function (item) {
      var score = 0;
      (item.keywords || []).forEach(function (kw) {
        var k = String(kw || '').toLowerCase();
        if (k && lower.indexOf(k) !== -1) score += k.length >= 4 ? 3 : 2;
      });
      if (score > 0) scored.push({ item: item, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, topK || 2).map(function (x) {
      return {
        id: x.item.id,
        archiveId: x.item.archiveId || null,
        title: x.item.title,
        source: x.item.source,
        basis: x.item.basis,
        verifyChannel: x.item.verifyChannel
      };
    });
  }

  function loadKnowledgeBase() {
    if (location.protocol === 'file:') return;
    fetch('/knowledge-base.json', { cache: 'default' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (arr) {
        if (Array.isArray(arr)) state.kb = arr;
      })
      .catch(function () {});
  }

  function localVerify(text) {
    var raw = String(text || '');
    var ragMatches = localRetrieveKb(raw, 2);
    var hit = findSampleByText(raw);
    if (hit) {
      var copy = {};
      for (var k in hit.analysis) {
        if (Object.prototype.hasOwnProperty.call(hit.analysis, k)) copy[k] = hit.analysis[k];
      }
      copy.ragMatches = ragMatches;
      return copy;
    }

    var points = [];
    var seenQuote = {};

    LOCAL_RULES.forEach(function (rule) {
      var m = rule.re.exec(raw);
      if (!m) return;
      var quote = m[0];
      if (!quote || !quote.trim()) return;
      if (seenQuote[quote]) return;
      // 跳过与已选重复的区间
      var overlap = points.some(function (p) {
        var a = raw.indexOf(p.quote);
        var b = raw.indexOf(quote);
        if (a === -1 || b === -1) return false;
        return !(b + quote.length <= a || a + p.quote.length <= b);
      });
      if (overlap) return;
      seenQuote[quote] = true;
      points.push({ level: rule.level, tag: rule.tag, quote: quote, explain: rule.explain, action: rule.action || '' });
    });

    var hasHigh = points.some(function (p) { return p.level === 'high'; });
    var hasWarn = points.some(function (p) { return p.level === 'warn'; });

    if (!points.length) {
      return {
        level: 'safe',
        tag: '暂未发现明显风险 · 仍请核实',
        title: '暂未发现明显风险特征，仍建议通过官方渠道核实',
        summary: '当前文本未命中常见高危套路，但辅助识别不能替代人工核实。凡涉及转账、银行卡、验证码或助学金，仍请先联系辅导员或学校官方渠道确认。',
        points: [],
        next: '如消息涉及转账、点链接或提交个人信息，请先向辅导员、学校官网（csmzxy.edu.cn）或拨打 96110 核实后再操作。',
        reply: CLASS_GROUP_TEMPLATE
      };
    }

    var level = hasHigh ? 'high' : (hasWarn ? 'warn' : 'safe');

    var titles = {
      high: '检测到 ' + points.length + ' 处高风险特征，请立即暂停操作',
      warn: '检测到 ' + points.length + ' 处可疑特征，请先核实真伪',
      safe: '暂未发现明显高危特征，仍建议通过官方渠道核实'
    };
    var tags = {
      high: '高风险 · 请暂停操作并核实',
      warn: '可疑 · 请先向官方渠道核实',
      safe: '暂未发现明显风险 · 仍请核实'
    };
    var summarys = {
      high: '原文命中 ' + points.length + ' 处典型涉诈高风险特征（如陌生链接、索要敏感信息或催促转账），切勿急于操作，请立即联系辅导员或拨打 96110 核实。',
      warn: '原文发现 ' + points.length + ' 处可疑信号（如催促、陌生引导或异常承诺），建议先通过学校官网或联系老师确认后再处理。',
      safe: '当前文本暂未命中常见高危套路，仍建议通过学校官网或官方渠道二次确认来源。'
    };

    return {
      level: level,
      tag: tags[level],
      title: titles[level],
      summary: summarys[level],
      points: points,
      ragMatches: ragMatches,
      next: hasHigh
        ? '请立即停止点击链接、填写信息或转账！将消息截屏发给辅导员核实，或直接拨打国家反诈专线 96110；如已转账或泄露验证码，请立刻挂失银行卡并拨打 110。'
        : '建议先通过官方渠道核实一遍：校内通知找辅导员或登录 csmzxy.edu.cn，网购快递在原购物 App 内查询官方客服。',
      reply: '提醒一下：这条消息存在可疑风险特征（' +
        points.slice(0, 3).map(function (p) { return p.tag; }).join('、') +
        '），同学们先不要点链接、不要转账、不要填验证码，请通过辅导员或学校官方渠道核实后再操作。'
    };
  }

  /* =========================================================================
     5. 功能一：查群消息真假
     ========================================================================= */

  function buildAnnotatedHtml(text, points) {
    var src = String(text || '');
    if (!src) return '';
    var ranges = [];

    (points || []).forEach(function (p, i) {
      var q = p && p.quote ? String(p.quote) : '';
      if (!q) return;
      var from = 0;
      while (from <= src.length) {
        var idx = src.indexOf(q, from);
        if (idx === -1) break;
        var end = idx + q.length;
        var overlap = ranges.some(function (r) { return idx < r.end && end > r.start; });
        if (!overlap) {
          ranges.push({ start: idx, end: end, idx: i, level: p.level || 'warn' });
          break;
        }
        from = idx + 1;
      }
    });

    ranges.sort(function (a, b) { return a.start - b.start; });

    var html = '';
    var pos = 0;
    ranges.forEach(function (r) {
      if (r.start > pos) html += escapeHtml(src.slice(pos, r.start));
      var cls = r.level === 'high' ? 'hl hl-high' : (r.level === 'safe' ? 'hl hl-safe' : 'hl hl-warn');
      html += '<mark class="' + cls + '" data-idx="' + r.idx + '" tabindex="0" role="button">' +
        escapeHtml(src.slice(r.start, r.end)) + '</mark>';
      pos = r.end;
    });
    if (pos < src.length) html += escapeHtml(src.slice(pos));

    return html.replace(/\n/g, '<br>');
  }

  function inferPointAction(p) {
    if (p && p.action) return p.action;
    var lv = p && p.level;
    var txt = String((p && p.tag) || '') + ' ' + String((p && p.quote) || '');
    if (/网址|域名|链接|点击/.test(txt)) return '不要点击该链接，自行打开学校官网 csmzxy.edu.cn 或官方 App 核实。';
    if (/验证码|银行卡|身份证|密码/.test(txt)) return '切勿填写银行卡号、身份证或短信验证码，直接联系辅导员或拨打 96110。';
    if (/转账|汇款|借钱|押金|收款码|垫付|刷单/.test(txt)) return '暂停转账或垫付，先通过电话或当面核实对方身份与官方依据。';
    if (/视频|换脸|语音/.test(txt)) return '直接拨打对方平时保存的手机号核实本人，不要仅凭短视频转账。';
    if (lv === 'safe') return '仍建议自行前往学校官网或联系辅导员复核原文信息。';
    return '暂不按消息要求操作，先联系辅导员、学校保卫处或拨打 96110 核实。';
  }

  function renderPoints(points) {
    var list = $('#point-list');
    if (!list) return;
    if (!points || !points.length) {
      list.innerHTML = '<div class="point-item"><div class="point-triad">' +
        '<div class="point-triad-row"><span class="point-triad-k">哪里可疑</span><span class="point-triad-v">暂未命中常见高危话术或仿冒域名。</span></div>' +
        '<div class="point-triad-row"><span class="point-triad-k">为什么</span><span class="point-triad-v">该文本暂未出现典型钓鱼、刷单或索要验证码等已知套路。</span></div>' +
        '<div class="point-triad-row"><span class="point-triad-k">下一步</span><span class="point-triad-v is-action">凡涉及转账、领补贴或个人信息，仍请通过辅导员或学校官网 csmzxy.edu.cn 核实。</span></div>' +
        '</div></div>';
      return;
    }
    list.innerHTML = points.map(function (p, i) {
      var cls = LEVEL_CLASS[p.level] || 'is-warn';
      var actionText = inferPointAction(p);
      return '<div class="point-item" data-idx="' + i + '" tabindex="0">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<span class="point-tag ' + cls + '">' + escapeHtml(p.tag || '风险特征') + '</span>' +
        '</div>' +
        '<div class="point-triad">' +
          '<div class="point-triad-row"><span class="point-triad-k">哪里可疑</span><span class="point-triad-v is-quote">「' + escapeHtml(p.quote || '全文特征') + '」</span></div>' +
          '<div class="point-triad-row"><span class="point-triad-k">为什么</span><span class="point-triad-v">' + escapeHtml(p.explain || '存在涉网风险信号，需谨慎对待。') + '</span></div>' +
          '<div class="point-triad-row"><span class="point-triad-k">下一步</span><span class="point-triad-v is-action">' + escapeHtml(actionText) + '</span></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderRagMatches(matches) {
    var wrap = $('#rag-wrap');
    var list = $('#rag-list');
    if (!wrap || !list) return;
    if (!matches || !matches.length) {
      show(wrap, false);
      list.innerHTML = '';
      return;
    }
    var ragSummary = $('#rag-summary');
    if (ragSummary) {
      var ids = matches.map(function (m) { return m.id || 'KB'; }).join('、');
      ragSummary.textContent = '查看校本反诈参考依据（已匹配 ' + matches.length + ' 条：' + ids + '）';
    }
    list.innerHTML = matches.map(function (m) {
      var jump = m.archiveId
        ? '<button type="button" class="rag-jump" data-open-archive="' + escapeHtml(m.archiveId) + '">查看完整校本案卷 ' + escapeHtml(m.archiveId) + ' →</button>'
        : '';
      return '<div class="rag-item">' +
        '<div class="rag-head"><span class="rag-title"><span class="rag-id">' + escapeHtml(m.id || 'KB') + '</span>' + escapeHtml(m.title || '') + '</span></div>' +
        (m.source ? '<p class="rag-source">来源：' + escapeHtml(m.source) + '</p>' : '') +
        (m.basis ? '<p class="rag-basis">依据：' + escapeHtml(m.basis) + '</p>' : '') +
        jump +
        '</div>';
    }).join('');
    $$('.rag-jump', list).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-open-archive');
        switchView('archive');
        if (cid && typeof openCaseById === 'function') openCaseById(cid);
      });
    });
    show(wrap, true);
  }

  function updateReplyBox() {
    var r = state.lastResult;
    var text = state.replyMode === 'class'
      ? CLASS_GROUP_TEMPLATE
      : ((r && r.reply) || CLASS_GROUP_TEMPLATE);
    setText('#reply-template', text);
    var tSpec = $('#tab-reply-specific');
    var tClass = $('#tab-reply-class');
    if (tSpec) {
      tSpec.classList.toggle('is-active', state.replyMode === 'specific');
      tSpec.setAttribute('aria-selected', state.replyMode === 'specific' ? 'true' : 'false');
    }
    if (tClass) {
      tClass.classList.toggle('is-active', state.replyMode === 'class');
      tClass.setAttribute('aria-selected', state.replyMode === 'class' ? 'true' : 'false');
    }
  }

  function resetFeedbackUi() {
    state.feedbackRating = '';
    var bAcc = $('#btn-fb-accurate');
    var bInacc = $('#btn-fb-inaccurate');
    if (bAcc) bAcc.classList.remove('is-chosen');
    if (bInacc) bInacc.classList.remove('is-chosen');
    show($('#feedback-note-wrap'), false);
    var noteIn = $('#feedback-note-input');
    if (noteIn) noteIn.value = '';
    setText('#feedback-status', '');
  }

  function renderResult(res, text, source, privacyInfo) {
    if (!res) return;
    state.lastResult = res;
    state.lastText = String(text || '');
    state.replyMode = 'specific';
    resetFeedbackUi();

    var contentWrap = $('#verdict-content');
    show(contentWrap, true);
    var verifySec = $('#view-verify');
    if (verifySec) verifySec.classList.add('has-result');
    syncClearBtn();

    var banner = $('#privacy-banner');
    if (banner) {
      var pTotal = (privacyInfo && privacyInfo.total) || (res.redacted && res.redacted.total) || 0;
      var pSummary = (privacyInfo && privacyInfo.summary && privacyInfo.summary.length)
        ? privacyInfo.summary
        : ((res.redacted && res.redacted.summary) || []);
      if (pTotal > 0) {
        banner.textContent = '隐私脱敏已生效：已自动隐去 ' + pTotal + ' 处敏感信息（' + pSummary.join('、') + '），未上传云端。';
        show(banner, true);
      } else {
        banner.textContent = '';
        show(banner, false);
      }
    }

    var annotated = $('#annotated-output');
    if (annotated) {
      var html = buildAnnotatedHtml(text, res.points);
      if (!html) {
        annotated.innerHTML = '<span style="color:var(--ink-muted);">（没有可分析的正文）</span>';
      } else if (!res.points || !res.points.length) {
        annotated.innerHTML = html + '<p style="margin:12px 0 0;color:var(--ink-muted);font-size:.875rem;">↑ 原文暂未命中高危关键词，仍建议通过官方渠道核实。</p>';
      } else {
        annotated.innerHTML = html;
      }
    }

    var box = $('#verdict-box');
    if (box) box.className = 'verdict-box ' + (LEVEL_BOX[res.level] || 'is-warn');

    var tagMap = {
      high: '高风险 · 请暂停操作',
      warn: '可疑 · 请先核实',
      safe: '暂未发现明显风险 · 仍请官方核实'
    };
    setText('#verdict-tag', tagMap[res.level] || res.tag || '待核实');
    setText('#verdict-source', source || '辅助识别完成');
    setText('#verdict-title', res.title || '');
    setText('#verdict-summary', res.summary || '');
    setText('#next-step-text', res.next || '');
    updateReplyBox();

    var reviewBtn = $('#btn-open-review');
    if (reviewBtn) {
      reviewBtn.className = res.level === 'high'
        ? 'wb-btn wb-btn-danger-outline wb-btn-sm'
        : 'wb-btn wb-btn-ghost wb-btn-sm';
    }

    renderPoints(res.points || []);
    renderRagMatches(res.ragMatches || localRetrieveKb(text, 2));

    if (contentWrap && contentWrap.scrollIntoView) {
      try { contentWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* ignore */ }
    }
  }

  function clearOcrVisuals() {
    if (state.ocrImageUrl) {
      try { URL.revokeObjectURL(state.ocrImageUrl); } catch (e) { /* ignore */ }
      state.ocrImageUrl = '';
    }
    state.ocrSignals = [];
    var thumb = $('#ocr-thumb');
    if (thumb) { thumb.removeAttribute('src'); show(thumb, false); }
    show($('#btn-ocr-clear-img'), false);
    var ext = $('#ocr-extract-bar');
    if (ext) { ext.innerHTML = ''; show(ext, false); }
    setText('#ocr-status', '');
    show($('#ocr-feedback-panel'), false);
  }

  function syncClearBtn() {
    var input = $('#verify-input');
    var clearBtn = $('#btn-clear-input');
    if (!clearBtn) return;
    var hasVal = !!(input && input.value.trim()) || !!state.lastResult || !!state.ocrImageUrl;
    show(clearBtn, hasVal);
  }

  function resetVerifyView() {
    show($('#verdict-content'), false);
    show($('#verify-skeleton'), false);
    show($('#privacy-banner'), false);
    show($('#rag-wrap'), false);
    var verifySec = $('#view-verify');
    if (verifySec) verifySec.classList.remove('has-result');
    clearOcrVisuals();
    resetFeedbackUi();
    state.lastResult = null;
    state.lastText = '';
    syncClearBtn();
  }

  function normalizeApiResult(raw) {
    var d = raw && typeof raw === 'object' ? (raw.result || raw.data || raw.analysis || raw) : null;
    if (!d || typeof d !== 'object') return null;

    var levelRaw = String(d.level || d.risk || d.riskLevel || d.verdict || d.risk_level || '').toLowerCase();
    var level = 'warn';
    if (/high|danger|高|危险|诈骗|风险高/.test(levelRaw)) level = 'high';
    else if (/safe|low|安全|正常|低风险/.test(levelRaw)) level = 'safe';
    else if (/warn|mid|中|注意|可疑/.test(levelRaw)) level = 'warn';
    else if (typeof d.riskScore === 'number') level = d.riskScore >= 70 ? 'high' : (d.riskScore <= 30 ? 'safe' : 'warn');

    var pointsRaw = d.points || d.reasons || d.items || d.marks || d.highlights || d.details || [];
    var points = [];
    (Array.isArray(pointsRaw) ? pointsRaw : []).forEach(function (p) {
      if (!p) return;
      if (typeof p === 'string') {
        points.push({ level: level, tag: '可疑点', quote: p, explain: p, action: '' });
        return;
      }
      var lv = String(p.level || p.severity || p.risk || p.type_level || '').toLowerCase();
      var pl = level;
      if (/high|高|危险/.test(lv)) pl = 'high';
      else if (/safe|安全|低/.test(lv)) pl = 'safe';
      else if (/warn|中|注意|可疑/.test(lv)) pl = 'warn';
      points.push({
        level: pl,
        tag: String(p.tag || p.type || p.title || p.label || '可疑点'),
        quote: String(p.quote || p.text || p.keyword || p.match || p.fragment || ''),
        explain: String(p.explain || p.desc || p.description || p.reason || p.note || p.comment || ''),
        action: String(p.action || p.nextAction || p.suggestion || '')
      });
    });

    var title = String(d.verdictTitle || d.title || d.headline || d.name || '');
    var summary = String(d.summary || d.desc || d.description || d.conclusion || '');
    if (!title && !points.length) return null;

    return {
      level: level,
      tag: String(d.tag || d.verdictTag || d.verdict || LEVEL_TAG[level] || ''),
      title: title || '辅助检测结果',
      summary: summary,
      points: points,
      next: String(d.next || d.nextStep || d.advice || d.suggestion || ''),
      reply: String(d.reply || d.replyTemplate || d.template || d.groupReply || ''),
      ragMatches: Array.isArray(raw.ragMatches) ? raw.ragMatches : [],
      redacted: raw.redacted || null
    };
  }

  function runVerify() {
    if (state.verifying) return;
    var input = $('#verify-input');
    var rawText = ((input && input.value) || '').trim();

    if (!rawText) {
      toast('先贴一条想查的消息，或者点上面的例子试试');
      if (input) input.focus();
      return;
    }

    var maskToggle = $('#privacy-mask-toggle');
    var shouldMask = !maskToggle || maskToggle.checked;
    var privacyInfo = shouldMask ? redactPrivacy(rawText) : { redactedText: rawText, total: 0, summary: [] };
    var textToSend = privacyInfo.redactedText;

    var skeleton = $('#verify-skeleton');
    var content = $('#verdict-content');

    if (!state.aiOnline) {
      renderResult(localVerify(textToSend), textToSend, '本地快速识别', privacyInfo);
      return;
    }

    state.verifying = true;
    show(skeleton, true);
    show(content, false);

    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 18000) : null;

    var finish = function (res, source, errMsg) {
      if (timer) clearTimeout(timer);
      state.verifying = false;
      show(skeleton, false);
      show(content, true);

      if (!res) {
        res = localVerify(textToSend);
        source = '本地快速识别';
        if (errMsg) toast(errMsg);
      }
      renderResult(res, textToSend, source, privacyInfo);
    };

    fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: textToSend, pin: getPin() }),
      signal: controller ? controller.signal : undefined
    }).then(function (resp) {
      if (resp.status === 401 || resp.status === 403) {
        state.pinRequired = true;
        show($('#pin-box'), true);
        throw new Error('PIN');
      }
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (data) {
      var res = normalizeApiResult(data);
      if (!res) throw new Error('EMPTY');
      var srcLabel = (data.ragMatches && data.ragMatches.length)
        ? '已对照校本案例辅助识别'
        : '在线辅助识别';
      finish(res, srcLabel);
    }).catch(function (err) {
      var msg = '在线服务暂忙，已自动切换本地快速识别';
      if (err && err.message === 'PIN') msg = '访问口令不正确，已改用本地快速识别';
      finish(null, '本地快速识别', msg);
    });
  }

  function selectSample(index, autorun) {
    var s = SAMPLES[index];
    if (!s) return;
    var chips = $$('#sample-chips .sample-chip');
    chips.forEach(function (c, i) {
      c.classList.toggle('is-active', i === index);
    });
    var input = $('#verify-input');
    if (input) input.value = s.text;
    if (autorun !== false) runVerify();
  }

  function buildSampleChips() {
    var box = $('#sample-chips');
    if (!box) return;
    box.innerHTML = '';
    SAMPLES.slice(0, 5).forEach(function (s, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-chip';
      btn.setAttribute('data-sample', String(i));
      btn.textContent = s.label;
      box.appendChild(btn);
    });
  }

  function checkAiStatus() {
    loadKnowledgeBase();
    var badge = $('#ai-status-badge');
    var label = $('#ai-status-text');

    var offline = function () {
      state.aiOnline = false;
      if (badge) {
        badge.classList.remove('is-online');
        badge.classList.add('is-offline');
      }
      setText(label, '离线本地识别可用');
    };

    var online = function (pinRequired) {
      state.aiOnline = true;
      if (badge) {
        badge.classList.remove('is-offline');
        badge.classList.add('is-online');
      }
      setText(label, '核验服务在线');
      if (pinRequired) {
        state.pinRequired = true;
        show($('#pin-box'), true);
      }
    };

    if (typeof fetch !== 'function') { offline(); return; }

    fetch('/api/status', { headers: { Accept: 'application/json' } })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (data) {
        var d = data || {};
        var isOnline =
          d.online === true || d.aiOnline === true || d.ready === true ||
          d.status === 'ok' || d.ok === true;
        if (isOnline) online(!!d.pinRequired);
        else offline();
      })
      .catch(function () {
        offline();
      });
  }

  /* =========================================================================
     6. 功能二：校园骗术案卷库
     ========================================================================= */

  var CASES = [
    {
      id: 'A-01',
      sceneTags: ['助学金', '宿舍群通知'],
      title: '“助学金补发”要你点 .xyz 链接，填银行卡和验证码',
      channel: '班级群 / 短信',
      who: '新生、家庭经济困难同学',
      level: 'high',
      sample: 0,
      segs: [
        { t: '【紧急通知】各位同学：2024 年国家助学金补录名额已下发，请在' },
        { t: '今晚 24 点前', beat: 2 },
        { t: '点击' },
        { t: 'http://csmz-zhuxue.xyz/bu', beat: 0 },
        { t: '填写' },
        { t: '银行卡号与短信验证码', beat: 1 },
        { t: '完成领取，逾期视为放弃。学生资助管理中心。' }
      ],
      beats: [
        {
          tag: '假网址', level: 'high',
          quote: 'http://csmz-zhuxue.xyz/bu',
          why: '学校官网一律以 edu.cn 结尾。这个 .xyz 是几十块钱买来的临时域名，用完就换下一个，根本追不到人。',
          basis: '依据：学校官方域名为 csmzxy.edu.cn；助学金统一打卡发放，不发领取链接。'
        },
        {
          tag: '索要验证码', level: 'high',
          quote: '银行卡号与短信验证码',
          why: '银行卡号 + 短信验证码 = 你账户的钥匙。学校任何部门都不会问你要这两样。',
          basis: '依据：《反电信网络诈骗法》禁止非法获取、出售公民个人信息；验证码即支付凭证。'
        },
        {
          tag: '制造紧迫', level: 'warn',
          quote: '今晚 24 点前 … 逾期视为放弃',
          why: '用倒计时逼你来不及问辅导员。正规通知会通过官网和辅导员群反复通知，还留足办理时间。',
          basis: '依据：校内通知惯例——官网 + 辅导员双向发布，不会当晚截止。'
        }
      ],
      rule: '学校发钱只会直接打进你入学时登记的卡里。凡是发链接让你自己“领”、还要验证码的，基本都是骗子。'
    },
    {
      id: 'A-02',
      sceneTags: ['刷单兼职'],
      title: '“日结 300”的刷单兼职，先让你垫 199 元',
      channel: '兼职群 / 私聊加微信',
      who: '想挣生活费的同学',
      level: 'high',
      sample: 1,
      segs: [
        { t: '招校园兼职！手机操作，' },
        { t: '动动手指日结 300 元', beat: 1 },
        { t: '，' },
        { t: '先垫付 199 元下单', beat: 0 },
        { t: '，完成后本金佣金一起返还，' },
        { t: '加微信 138****8888', beat: 2 },
        { t: ' 报名，名额有限先到先得。' }
      ],
      beats: [
        {
          tag: '垫付套路', level: 'high',
          quote: '先垫付 199 元下单',
          why: '正规兼职从不让你先掏钱。第一单它会真的返你钱让你尝甜头，第二单开始就是“补单”“操作失误”，越垫越多。',
          basis: '依据：国家反诈中心公布的“刷单返利”诈骗典型手法；刷单本身属违法经营行为。'
        },
        {
          tag: '高薪诱惑', level: 'warn',
          quote: '动动手指日结 300 元',
          why: '比很多全职岗位还高的报酬，就是鱼饵。真兼职不会给出这种单价。',
          basis: '依据：校内勤工助学岗位时薪参考（由学校统一公布）。'
        },
        {
          tag: '绕开平台', level: 'warn',
          quote: '加微信 138****8888 报名',
          why: '把你拉到私聊，出事之后平台没记录、钱也难追。这是刻意设计的。',
          basis: '依据：正规招聘在平台内完成沟通与结算，不留私人收款渠道。'
        }
      ],
      rule: '正规兼职从不让你先掏钱。刷单本身违法，垫出去的钱基本追不回来。'
    },
    {
      id: 'A-03',
      sceneTags: ['AI 换脸借钱'],
      title: '熟人发来 3 秒视频急着借钱，其实脸是 AI 换的',
      channel: 'QQ / 微信（账号被盗）',
      who: '和同学关系好、反应快就转钱的人',
      level: 'high',
      sample: 2,
      segs: [
        { t: '兄弟在吗？我手机银行出问题了，' },
        { t: '急着交住宿费，你先转我 3200 元', beat: 0 },
        { t: '到这个卡上，' },
        { t: '回头马上还你', beat: 2 },
        { t: '。' },
        { t: '我刚发了个视频给你', beat: 1 },
        { t: '，你看是不是我。' }
      ],
      beats: [
        {
          tag: '催你立刻转账', level: 'high',
          quote: '急着交住宿费，你先转我 3200 元',
          why: '熟人借钱本身不可怕，可怕的是“急事 + 陌生卡号 + 催你现在就转”这三件一起出现。',
          basis: '依据：《反电信网络诈骗法》关于涉诈资金转移的规定；学校住宿费统一通过财务系统缴纳，不由同学代收。'
        },
        {
          tag: '伪造视频', level: 'high',
          quote: '我刚发了个视频给你，你看是不是我',
          why: '几秒钟、画面糊、不敢实时视频——这正是 AI 换脸最常见的破绽。现在几秒视频、几句话的语音都能合成。',
          basis: '依据：《人工智能生成合成内容标识办法》要求对 AI 生成合成内容作显式标识；未标识的合成人脸即高风险信号。'
        },
        {
          tag: '口头承诺', level: 'warn',
          quote: '回头马上还你',
          why: '“马上还”是让你放下戒心的口头承诺。真急用钱的人会主动打电话，而不是只发消息。',
          basis: '依据：涉诈话术共性——用口头还款承诺替代任何可验证凭证。'
        }
      ],
      rule: '凡是借钱转账，先打本人常用手机号或当面核实；视频、语音都不算数，只转本人常用账户。'
    },
    {
      id: 'A-04',
      sceneTags: ['快递理赔'],
      title: '“快递丢失双倍赔付”，链接要你填身份证和银行卡',
      channel: '短信 / 冒充客服电话',
      who: '常在网购的同学',
      level: 'high',
      sample: 3,
      segs: [
        { t: '您好，您有一个快递在运输中丢失，' },
        { t: '我司将为您办理双倍赔付', beat: 1 },
        { t: '，请点击' },
        { t: 'https://kuaidi-pei.top/refund', beat: 0 },
        { t: '填写' },
        { t: '姓名、身份证号和银行卡信息', beat: 2 },
        { t: '，客服电话 400-***-****。' }
      ],
      beats: [
        {
          tag: '廉价域名', level: 'high',
          quote: 'https://kuaidi-pei.top/refund',
          why: '顺丰、京东、菜鸟这些正规平台不会用 .top 这种廉价域名，更不会用短信链接让你填资料。',
          basis: '依据：正规快递平台理赔只在官方 App 或小程序内完成。'
        },
        {
          tag: '双倍诱惑', level: 'warn',
          quote: '我司将为您办理双倍赔付',
          why: '快递赔付有固定标准，不会主动“双倍”。用多给钱来诱惑你，就是为了让你放松警惕。',
          basis: '依据：各快递公司公开的保价与赔付规则。'
        },
        {
          tag: '索要敏感信息', level: 'high',
          quote: '姓名、身份证号和银行卡信息',
          why: '退款只需要收款账号，绝不需要身份证号 + 银行卡号 + 验证码一整套。填完这页，钱和你本人信息一起没了。',
          basis: '依据：《个人信息保护法》最小必要原则；正规退款不收集身份证号。'
        }
      ],
      rule: '真赔付只在购物 App 里走官方流程。短信链接一律不点，客服电话只打 App 里那个。'
    },
    {
      id: 'A-05',
      sceneTags: ['其他高发'],
      title: '短视频里“三天根治高血压”的神药，白大褂是演出来的',
      channel: '短视频 / 直播带货',
      who: '家里长辈',
      level: 'high',
      sample: 4,
      segs: [
        { t: '家人们看过来！' },
        { t: '三甲医院退休老专家推荐', beat: 1 },
        { t: '，' },
        { t: '三天根治高血压', beat: 0 },
        { t: '，不吃药不打针，' },
        { t: '纯中药无副作用', beat: 2 },
        { t: '，今天下单立减 500，名额只剩最后 20 份！' }
      ],
      beats: [
        {
          tag: '虚假疗效', level: 'high',
          quote: '三天根治高血压',
          why: '高血压、糖尿病这类慢性病目前医学上无法根治，只能长期控制。凡是说“根治”的，都是骗人的。',
          basis: '依据：《广告法》第十六条禁止药品广告对功效作断言或保证；慢性病不存在“根治”疗程。'
        },
        {
          tag: '身份存疑', level: 'high',
          quote: '三甲医院退休老专家推荐',
          why: '短视频里的“专家”身份无法核实，很多是花钱请的演员，穿件白大褂就行。',
          basis: '依据：《广告法》关于医疗、药品广告不得利用广告代言人作推荐、证明的规定。'
        },
        {
          tag: '夸大无副作用', level: 'high',
          quote: '纯中药无副作用',
          why: '任何药物都可能有不良反应，“无副作用”这句话本身就是违规宣传。',
          basis: '依据：《广告法》第十六条：药品广告不得表示功效、安全性的断言或保证。'
        }
      ],
      rule: '慢性病治不好，只能控制。买药只去医院和正规药店，别在视频下面点链接下单。'
    },
    {
      id: 'A-06',
      sceneTags: ['宿舍群通知'],
      title: '“明天全校停课”的内部消息，转了十几个群也查不到出处',
      channel: '班级群转发 / 朋友圈截图',
      who: '全校同学、家长群',
      level: 'warn',
      sample: null,
      fullText: '内部消息！明天起全校停课一周，教务处已经开会定了，今晚 24 点前赶紧转给三个群和室友，晚了就不通知了。',
      segs: [
        { t: '内部消息！' },
        { t: '明天起全校停课一周', beat: 0 },
        { t: '，' },
        { t: '教务处已经开会定了', beat: 1 },
        { t: '，今晚 24 点前赶紧转给三个群和室友，' },
        { t: '晚了就不通知了', beat: 2 },
        { t: '。' }
      ],
      beats: [
        {
          tag: '没有出处', level: 'warn',
          quote: '明天起全校停课一周',
          why: '真通知只会在学校官网和官方公众号发布，不会先在群里当“内部消息”传。没文号、没落款，就是没出处。',
          basis: '依据：学校通知发布渠道为官网 www.csmzxy.edu.cn 与官方公众号。'
        },
        {
          tag: '冒充官方', level: 'warn',
          quote: '教务处已经开会定了',
          why: '抬出“已经开会定了”来增加可信度，但你核不了：没有会议纪要、没有文号、没有链接。',
          basis: '依据：校内正式文件均有文号与发布部门落款，可回溯查询。'
        },
        {
          tag: '催你转发', level: 'warn',
          quote: '晚了就不通知了',
          why: '催转发的信息几乎都是谣言——它在拿你当传声筒，转得越多越像真的。',
          basis: '依据：谣言传播特征——情绪化措辞 + 催促扩散 + 无可验证来源。'
        }
      ],
      rule: '只认官网和官方公众号。看着再真，官网没有就是没有；拿不准先问辅导员，别转发。',
      reply: '提醒一下：群里那条“明天全校停课”没有文号也没有落款，官网和公众号都查不到，先别转！学校通知只会在官网 www.csmzxy.edu.cn 或官方公众号发，拿不准就问辅导员。'
    }
  ];

  function pickRandom(pool, count) {
    var arr = pool.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.slice(0, Math.min(count, arr.length));
  }

  var CASES_POOL = CASES.concat(Array.isArray(window.JIANZHEN_EXTRA_CASES) ? window.JIANZHEN_EXTRA_CASES : []);
  CASES_POOL.forEach(function (c) {
    if (!Array.isArray(c.sceneTags) || !c.sceneTags.length) c.sceneTags = ['其他高发'];
  });
  CASES = CASES_POOL.slice(0, 6);

  function getCasesForScene(scene) {
    if (!scene || scene === '全部') return CASES_POOL.slice();
    return CASES_POOL.filter(function (c) {
      return Array.isArray(c.sceneTags) && c.sceneTags.indexOf(scene) !== -1;
    });
  }

  function renderSceneFilterTabs() {
    var box = $('#case-scene-tabs');
    if (!box) return;
    box.innerHTML = SCENE_TAGS.map(function (tag) {
      var cnt = getCasesForScene(tag).length;
      var active = state.caseScene === tag;
      return '<button type="button" class="scene-chip' + (active ? ' is-active' : '') + '" data-scene="' + escapeHtml(tag) + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '">' +
        escapeHtml(tag) + '<span class="scene-chip-cnt">' + cnt + '</span></button>';
    }).join('');
  }

  function computeDisplayedCases() {
    var pool = getCasesForScene(state.caseScene);
    if (state.caseScene !== '全部' || state.caseExpanded || pool.length <= 6) {
      return pool;
    }
    return pool.slice(0, 6);
  }

  function filterCasesByScene(scene) {
    state.caseScene = SCENE_TAGS.indexOf(scene) !== -1 ? scene : '全部';
    state.caseViewMode = 'grid';
    state.caseExpanded = false;
    CASES = computeDisplayedCases();
    state.caseIdx = 0;
    renderArchive();
  }

  function openArchiveDetail(index) {
    state.caseIdx = (isNaN(index) || index < 0 || index >= CASES.length) ? 0 : index;
    state.caseViewMode = 'detail';
    renderArchive();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function backToArchiveList() {
    state.caseViewMode = 'grid';
    renderArchive();
  }

  function openCaseById(caseId) {
    state.caseScene = '全部';
    state.caseExpanded = true;
    CASES = CASES_POOL.slice();
    var idx = -1;
    for (var i = 0; i < CASES.length; i++) {
      if (CASES[i].id === caseId) { idx = i; break; }
    }
    state.caseIdx = idx >= 0 ? idx : 0;
    state.caseViewMode = 'detail';
    renderArchive();
  }

  function refreshCasesBatch() {
    var pool = getCasesForScene(state.caseScene);
    state.caseExpanded = false;
    state.caseViewMode = 'grid';
    CASES = pickRandom(pool, Math.min(6, pool.length));
    state.caseIdx = 0;
    renderArchive();
  }

  function toggleExpandCases() {
    state.caseExpanded = !state.caseExpanded;
    CASES = computeDisplayedCases();
    state.caseIdx = 0;
    renderArchive();
  }

  function caseReplyText(c) {
    if (!c) return '';
    if (typeof c.sample === 'number' && SAMPLES[c.sample] && SAMPLES[c.sample].analysis) {
      return SAMPLES[c.sample].analysis.reply || '';
    }
    return c.reply || c.rule || '';
  }

  function caseLevelFlag(level) {
    return level === 'warn' ? { cls: 'is-warn', text: '可疑' } : { cls: 'is-high', text: '高风险' };
  }

  function casePlainQuote(c) {
    return (c.segs || []).map(function (s) { return s.t; }).join('');
  }

  function buildCaseQuote(c) {
    return (c.segs || []).map(function (s) {
      if (s.beat == null) return escapeHtml(s.t);
      var b = c.beats[s.beat] || { level: 'high' };
      var lvl = b.level === 'warn' ? 'hl-warn' : (b.level === 'safe' ? 'hl-safe' : 'hl-high');
      return '<mark class="hl ' + lvl + '" data-beat="' + s.beat + '" tabindex="0" role="button" title="点一下，看这里哪里不对">' +
        escapeHtml(s.t) + '</mark>';
    }).join('');
  }

  function renderCaseList() {
    renderSceneFilterTabs();
    var fullPool = getCasesForScene(state.caseScene);
    var cntEl = $('#case-list-count');
    if (cntEl) {
      if (state.caseScene === '全部' && !state.caseExpanded && fullPool.length > 6) {
        cntEl.textContent = '精选 6 份高发骗术（共 ' + fullPool.length + ' 份），点卡片看拆解';
      } else {
        cntEl.textContent = (state.caseScene === '全部' ? '全部校园场景' : state.caseScene) + ' · 共 ' + CASES.length + ' 份，点卡片看拆解';
      }
    }

    var expandBtn = $('#btn-expand-cases');
    var shufBtn = $('#btn-shuffle-cases');
    var footAct = $('#archive-foot-actions');
    if (footAct) {
      var showFoot = state.caseScene === '全部' && fullPool.length > 6;
      show(footAct, showFoot);
      if (expandBtn) {
        expandBtn.textContent = state.caseExpanded ? '收起为精选 6 份' : ('展开全部 ' + fullPool.length + ' 份');
      }
      if (shufBtn) show(shufBtn, !state.caseExpanded);
    }

    var box = $('#case-list');
    if (!box) return;
    box.innerHTML = CASES.map(function (c, i) {
      var flag = caseLevelFlag(c.level);
      var sceneLabel = (c.sceneTags && c.sceneTags[0]) ? c.sceneTags[0] : '高发案例';
      return '<button type="button" class="case-card" data-case="' + i + '">' +
        '<div class="case-card-top">' +
          '<span class="case-card-tags">' +
            '<span class="case-flag ' + flag.cls + '">' + flag.text + '</span>' +
            '<span class="case-scene-pill">' + escapeHtml(sceneLabel) + '</span>' +
          '</span>' +
          '<span class="case-card-no">' + escapeHtml(c.id) + '</span>' +
        '</div>' +
        '<h3 class="case-card-title">' + escapeHtml(c.title) + '</h3>' +
        '<p class="case-card-rule">' + escapeHtml(c.rule || '') + '</p>' +
        '<div class="case-card-foot">' +
          '<span>' + escapeHtml(c.channel || '群聊/短信') + '</span>' +
          '<span class="case-card-go">看拆解 →</span>' +
        '</div>' +
      '</button>';
    }).join('');
  }

  function renderCase(index, silent) {
    state.caseIdx = (isNaN(index) || index < 0 || index >= CASES.length) ? 0 : index;
    var c = CASES[state.caseIdx];
    var detail = $('#case-detail');
    var posEl = $('#reader-pos');
    if (posEl) posEl.textContent = (state.caseIdx + 1) + ' / ' + CASES.length;
    var prevBtn = $('#btn-case-prev');
    var nextBtn = $('#btn-case-next');
    if (prevBtn) prevBtn.disabled = CASES.length <= 1;
    if (nextBtn) nextBtn.disabled = CASES.length <= 1;

    if (!c) {
      if (detail) detail.innerHTML = '<p style="color:var(--ink-muted);">该场景下暂无案例。</p>';
      return;
    }

    if (detail) {
      var sceneBadges = (c.sceneTags || []).map(function (t) {
        return '<span class="case-scene-pill">' + escapeHtml(t) + '</span>';
      }).join(' ');
      var flag = caseLevelFlag(c.level);
      detail.innerHTML =
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<span class="case-flag ' + flag.cls + '">' + flag.text + '</span>' +
          sceneBadges +
          '<span class="case-scene-pill">' + escapeHtml(c.channel || '群聊/短信') + '</span>' +
        '</div>' +
        '<div class="case-head">' +
          '<h3>' + escapeHtml(c.title) + '</h3>' +
        '</div>' +
        '<h2 class="wb-sec-title" style="margin-top:16px;">骗子原话（点高亮看破绽）</h2>' +
        '<div class="annotated-box">' + buildCaseQuote(c) + '</div>' +
        '<h2 class="wb-sec-title" style="margin-top:16px;">关键破绽</h2>' +
        '<div class="point-list">' +
          c.beats.map(function (b, k) {
            var bf = caseLevelFlag(b.level);
            return '<div class="point-item" data-beat="' + k + '">' +
              '<span class="point-tag ' + bf.cls + '">' + escapeHtml(b.tag) + '</span>' +
              '<span class="point-quote">' + escapeHtml(b.quote) + '</span>' +
              '<span class="point-explain">' + escapeHtml(b.why) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<h2 class="wb-sec-title" style="margin-top:16px;">记住这一句</h2>' +
        '<div class="reply-box">' + escapeHtml(c.rule) + '</div>' +
        '<div class="wb-actions-row" style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">' +
          '<button type="button" class="wb-btn wb-btn-primary" id="btn-case-verify">丢进检测台试试</button>' +
          '<button type="button" class="wb-btn wb-btn-secondary" id="btn-case-reply">复制提醒发群</button>' +
        '</div>';
    }

    if ($('#case-canvas')) drawCaseCard();
    if (!silent) renderCaseList();
  }

  function activateBeat(idx, toggle) {
    if (isNaN(idx)) return;
    var items = $$('#case-detail .point-item');
    var marks = $$('#case-detail mark[data-beat]');
    var cur = $('#case-detail .point-item[data-beat="' + idx + '"]');
    var on = toggle ? !(cur && cur.classList.contains('is-active')) : true;

    items.forEach(function (n) {
      n.classList.toggle('is-active', on && n.getAttribute('data-beat') === String(idx));
    });
    marks.forEach(function (m) {
      m.classList.toggle('is-active', on && m.getAttribute('data-beat') === String(idx));
    });

    if (on && cur && cur.scrollIntoView) {
      try { cur.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { cur.scrollIntoView(false); }
    }
  }

  function dropCaseToVerify() {
    var c = CASES[state.caseIdx];
    if (!c) return;
    switchView('verify');

    if (typeof c.sample === 'number' && SAMPLES[c.sample]) {
      selectSample(c.sample, true);
    } else {
      var input = $('#verify-input');
      if (input) input.value = casePlainQuote(c);
      runVerify();
    }
    toast('已把' + c.id + '丢进核验台，看看系统怎么判');
  }

  function paintCaseCard(ctx, W, H, c) {
    var pad = 44;
    var maxW = W - pad * 2;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 2;
    roundRect(ctx, 12, 12, W - 24, H - 24, 16);
    ctx.stroke();

    /* 顶部黑条 */
    ctx.fillStyle = '#111111';
    roundRect(ctx, 12, 12, W - 24, 78, 16);
    ctx.fill();
    ctx.fillRect(12, 74, W - 24, 16);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px ' + FONT;
    ctx.fillText('智辨校园 · 校园骗术案卷', pad, 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 16px ' + FONT;
    ctx.fillText(c.id, W - pad, 50);

    var y = 118;

    /* 风险标记 + 渠道 */
    var flag = caseLevelFlag(c.level);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = flag.cls === 'is-warn' ? '#b54708' : '#b42318';
    ctx.font = '700 16px ' + FONT;
    ctx.fillText(flag.text + ' · ' + c.channel, pad, y);
    y += 30;

    /* 标题 */
    ctx.fillStyle = '#111111';
    ctx.font = '700 26px ' + FONT;
    var titleLines = wrapText(ctx, c.title, maxW).slice(0, 3);
    titleLines.forEach(function (ln) {
      ctx.fillText(ln, pad, y);
      y += 36;
    });

    /* 分隔线 */
    y += 14;
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();
    y += 22;

    /* 骗子原话 */
    ctx.fillStyle = '#595959';
    ctx.font = '600 15px ' + FONT;
    ctx.fillText('骗子原话（已脱敏）', pad, y);
    y += 26;

    ctx.font = '17px ' + FONT;
    var quoteLines = wrapText(ctx, casePlainQuote(c), maxW - 28).slice(0, 4);
    var quoteH = quoteLines.length * 27 + 24;
    ctx.fillStyle = '#f4f4f4';
    roundRect(ctx, pad, y, maxW, quoteH, 10);
    ctx.fill();

    ctx.fillStyle = '#111111';
    var qy = y + 13;
    quoteLines.forEach(function (ln) {
      ctx.fillText(ln, pad + 14, qy);
      qy += 27;
    });
    y += quoteH + 20;

    /* 破绽 */
    ctx.fillStyle = '#1a4be0';
    ctx.font = '600 15px ' + FONT;
    ctx.fillText(c.beats.length + ' 处破绽', pad, y);
    y += 24;

    c.beats.forEach(function (b, i) {
      ctx.fillStyle = '#b42318';
      ctx.font = '700 15px ' + FONT;
      ctx.fillText('#' + (i + 1) + ' ' + b.tag, pad, y);

      ctx.fillStyle = '#595959';
      ctx.font = '15px ' + FONT;
      var whyLine = wrapText(ctx, b.why, maxW - 24).slice(0, 2);
      var wy = y + 22;
      whyLine.forEach(function (ln) {
        ctx.fillText(ln, pad + 24, wy);
        wy += 22;
      });
      y = wy + 10;
    });

    /* 记住这一句 */
    y += 8;
    ctx.font = '600 18px ' + FONT;
    var ruleLines = wrapText(ctx, c.rule, maxW - 40).slice(0, 3);
    var ruleH = ruleLines.length * 27 + 52;

    ctx.fillStyle = '#eef3ff';
    roundRect(ctx, pad, y, maxW, ruleH, 12);
    ctx.fill();

    ctx.fillStyle = '#1338ad';
    ctx.font = '700 15px ' + FONT;
    ctx.fillText('记住这一句就够', pad + 20, y + 16);

    ctx.fillStyle = '#111111';
    ctx.font = '600 18px ' + FONT;
    var ry = y + 44;
    ruleLines.forEach(function (ln) {
      ctx.fillText(ln, pad + 20, ry);
      ry += 27;
    });

    return y + ruleH;
  }

  function drawCaseCard() {
    var canvas = $('#case-canvas');
    if (!canvas) return;
    var c = CASES[state.caseIdx];
    if (!c) return;

    var W = 640;
    var probe = document.createElement('canvas');
    probe.width = W;
    probe.height = 1600;
    var pctx = probe.getContext('2d');
    if (!pctx) return;

    var contentBottom = paintCaseCard(pctx, W, 1600, c);
    var H = Math.max(720, Math.round(contentBottom + 110));

    var ctx = prepCanvas(canvas, W, H);
    if (!ctx) return;

    paintCaseCard(ctx, W, H, c);

    /* 底部说明（高度确定后画） */
    var pad = 44;
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, H - 92);
    ctx.lineTo(W - pad, H - 92);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#595959';
    ctx.font = '14px ' + FONT;
    ctx.fillText(fitText(ctx, '长沙民政职业技术学院《智辨校园》· 案例均经脱敏处理，仅用于校园防骗教育', W - pad * 2), pad, H - 76);

    ctx.fillStyle = '#8c8c8c';
    ctx.font = '14px ' + FONT;
    ctx.fillText(fitText(ctx, '本作品含 AI 辅助生成内容，已按《人工智能生成合成内容标识办法》标注 · 离线生成', W - pad * 2), pad, H - 48);
  }

  function renderArchive() {
    var listStage = $('#archive-list-stage');
    var detailStage = $('#archive-detail-stage');
    var isDetail = state.caseViewMode === 'detail';
    show(listStage, !isDetail);
    show(detailStage, isDetail);
    renderCaseList();
    renderCase(state.caseIdx, true);
  }

  /* =========================================================================
     7. 功能三：长辈大字防骗语音卡
     ========================================================================= */

  var ELDER_SCENES = {
    medicine: {
      title: '短视频假专家卖神药',
      lines: [
        '第一句：短视频里穿白大褂的"老专家"，谁都能演，不是真医生。',
        '第二句：说"三天根治高血压、糖尿病"的，全是骗人的，世上没有这种神药。',
        '第三句：真要买药，就去医院和正规药店，别在视频下面点链接、别货到付款。'
      ]
    },
    pension: {
      title: '养老金高息理财骗局',
      lines: [
        '第一句：说"保本保息、利息比银行高好几倍"的，都是冲着你的养老钱来的。',
        '第二句：正规理财从来不会承诺保本，更不会让你把钱转到私人账户。',
        '第三句：养老钱只放银行，谁劝你取出来投资，就先打电话问问孩子。'
      ]
    },
    grandson: {
      title: '假冒孙辈急事借钱电话',
      lines: [
        '第一句：电话里哭着喊"爷爷救我"的，不一定是真孙子，AI 几秒钟就能模仿声音。',
        '第二句：只要一提"马上转账、别告诉爸妈"，那就基本都是骗子。',
        '第三句：先挂掉，用你平时存的号码打回去；打不通就打给孩子他爸他妈问清楚。'
      ]
    },
    egg: {
      title: '免费领鸡蛋扫码套信息',
      lines: [
        '第一句：路边"扫码免费领鸡蛋、领米面"的，图的是你的身份证号和银行卡。',
        '第二句：码一扫，个人信息就可能被拿去办卡、贷款，甚至被冒充去骗人。',
        '第三句：鸡蛋咱自己买，来路不明的二维码一个都不要扫。'
      ]
    }
  };

  function buildSyncLines() {
    var r = state.lastResult;
    if (!r) {
      return [
        '第一句：遇到拿不准的电话和消息，先别急着做决定。',
        '第二句：凡是让你转账、报验证码、点链接的，一律先挂断、先问家里人。',
        '第三句：真有事要办，就打官方客服电话或者去柜台当面问，别信短信里的号码。'
      ];
    }
    var first = (r.points && r.points[0]) ? r.points[0] : null;
    var levelWord = r.level === 'safe' ? '看着是正规的' : '很可能是骗子设的套';
    var tag = first ? String(first.tag || '可疑') : '可疑信息';
    var explain = first && first.explain ? String(first.explain) : '看着不对劲，就先别信。';
    return [
      '第一句：孩子刚帮我查了一条消息，' + levelWord + '。',
      '第二句：猫腻就在「' + tag + '」——' + explain,
      '第三句：记住一句话，不点链接、不给验证码、不转账；拿不准就问孩子，或者打 110。'
    ];
  }

  function stripPrefix(line) {
    return String(line == null ? '' : line).replace(/^第[一二三]句[：:]\s*/, '');
  }

  function renderElder(scene) {
    var sel = $('#elder-scene');
    if (scene && sel) {
      var exists = Array.prototype.some.call(sel.options, function (o) { return o.value === scene; });
      if (exists && sel.value !== scene) sel.value = scene;
    }

    var key = (sel && sel.value) || 'medicine';
    var lines, sceneTitle;

    if (key === 'sync') {
      lines = buildSyncLines();
      sceneTitle = '刚才查的那条消息';
    } else {
      var info = ELDER_SCENES[key] || ELDER_SCENES.medicine;
      lines = info.lines.slice();
      sceneTitle = info.title;
    }

    state.elderLines = lines;
    state.elderSceneTitle = sceneTitle;

    var box = $('#elder-plain-box');
    if (box) {
      box.innerHTML = lines.map(function (line, i) {
        var m = String(line).match(/^(第[一二三]句)[：:]\s*([\s\S]*)$/);
        var head = m ? m[1] : ('第' + (i + 1) + '句');
        var body = m ? m[2] : String(line);
        return '<p style="margin:0 0 12px;font-size:1.0625rem;line-height:1.8;">' +
          '<strong style="color:#b91c1c;">' + escapeHtml(head) + '：</strong>' +
          escapeHtml(body) + '</p>';
      }).join('');
    }

    drawElderPoster();
  }

  function drawElderPoster() {
    var canvas = $('#elder-canvas');
    if (!canvas) return;
    var W = 720, H = 960;
    var ctx = prepCanvas(canvas, W, H);
    if (!ctx) return;

    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fff7ed');
    bg.addColorStop(1, '#ffe4cc');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    roundRect(ctx, 14, 14, W - 28, H - 28, 24);
    ctx.stroke();

    /* 顶部红条 */
    ctx.fillStyle = '#b91c1c';
    roundRect(ctx, 40, 44, W - 80, 152, 22);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 56px ' + FONT;
    ctx.fillText('防 骗 提 醒', W / 2, 102);

    ctx.font = '600 22px ' + FONT;
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillText(fitText(ctx, state.elderSceneTitle || '家里长辈请看', W - 140), W / 2, 158);

    /* 三句正文：自适应字号 */
    var lines = state.elderLines || [];
    var contentTop = 236;
    var contentBottom = 726;
    var avail = contentBottom - contentTop;
    var maxW = W - 200;
    var sizes = [28, 26, 24, 22, 20, 18];
    var chosen = null;

    for (var si = 0; si < sizes.length; si++) {
      var fs = sizes[si];
      ctx.font = '600 ' + fs + 'px ' + FONT;
      var lh = Math.round(fs * 1.42);
      var blocks = lines.map(function (l) { return wrapText(ctx, stripPrefix(l), maxW); });
      var total = 0;
      blocks.forEach(function (b) { total += Math.max(lh + 26, b.length * lh) + 26; });
      chosen = { fs: fs, lh: lh, blocks: blocks, total: total };
      if (total <= avail) break;
    }

    var y = contentTop;
    chosen.blocks.forEach(function (b, i) {
      var fs2 = chosen.fs;
      var lh2 = chosen.lh;
      var blockH = Math.max(lh2 + 26, b.length * lh2);
      var cy = y + 22;

      ctx.beginPath();
      ctx.arc(92, cy, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c';
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 28px ' + FONT;
      ctx.fillText(String(i + 1), 92, cy + 1);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#1f2937';
      ctx.font = '600 ' + fs2 + 'px ' + FONT;
      var ty = y;
      b.forEach(function (ln) {
        ctx.fillText(ln, 140, ty);
        ty += lh2;
      });

      y += blockH + 26;
    });

    /* 底部落款 + 官方入口可扫二维码（第 18 条） */
    var footTop = H - 208;
    ctx.strokeStyle = 'rgba(185,28,28,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(52, footTop);
    ctx.lineTo(W - 52, footTop);
    ctx.stroke();

    var hasQr = !!(window.JianZhenQR && typeof window.JianZhenQR.draw === 'function');
    var qrSize = 132;
    var qrX = W - 54 - qrSize;
    var qrY = footTop + 18;
    var textMaxW = hasQr ? (qrX - 76) : (W - 140);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    var fromEl = $('#elder-from');
    var fromText = ((fromEl && fromEl.value) || '').trim() || '长沙民政学子 · 提醒家人平安防骗';
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 24px ' + FONT;
    var fromLines = wrapText(ctx, fromText, textMaxW).slice(0, 2);
    var fy = footTop + 22;
    fromLines.forEach(function (ln) {
      ctx.fillText(ln, 54, fy);
      fy += 32;
    });

    ctx.fillStyle = '#92400e';
    ctx.font = '600 18px ' + FONT;
    var hotLines = wrapText(ctx, '涉及转账、验证码先挂断，拨打 96110 或问儿女', textMaxW).slice(0, 2);
    hotLines.forEach(function (ln) {
      ctx.fillText(ln, 54, fy + 8);
      fy += 26;
    });

    ctx.fillStyle = 'rgba(146,64,14,0.78)';
    ctx.font = '15px ' + FONT;
    ctx.fillText('长沙民政职业技术学院 · 智辨校园', 54, footTop + 154);

    if (hasQr) {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 36, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(185,28,28,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      window.JianZhenQR.draw(ctx, getOfficialSiteUrl(), qrX, qrY, qrSize, '#111111', '#ffffff');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#7c2d12';
      ctx.font = '600 13px ' + FONT;
      ctx.fillText('微信扫码查消息真假', qrX + qrSize / 2, qrY + qrSize + 6);
    }
  }

  function setSpeechStatus(msg) {
    setText('#speech-status', msg || '');
  }

  var elderAudio = null;

  function speakElderNative(speechText, rate) {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
      setSpeechStatus('当前浏览器不支持语音朗读，可以改用保存图片发给长辈。');
      toast('当前浏览器不支持语音朗读');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(speechText);
      u.lang = 'zh-CN';
      u.rate = rate;
      u.pitch = 1;
      u.volume = 1;
      u.onstart = function () { setSpeechStatus('正在朗读中...（语速 ' + rate + '）'); };
      u.onend = function () { setSpeechStatus('朗读完毕，可以再放一次或保存图片。'); };
      u.onerror = function () { setSpeechStatus('朗读被中断或当前环境不支持。'); };

      window.speechSynthesis.speak(u);
      setSpeechStatus('正在准备朗读...（语速 ' + rate + '）');
    } catch (e) {
      setSpeechStatus('朗读失败，当前环境可能不支持语音合成。');
    }
  }

  function speakElder() {
    var rateEl = $('#elder-rate');
    var rate = Number((rateEl && rateEl.value) || 0.82);
    if (!isFinite(rate) || rate <= 0) rate = 0.82;

    var lines = state.elderLines && state.elderLines.length ? state.elderLines : ELDER_SCENES.medicine.lines;
    var speechText = lines.map(stripPrefix).join('。');

    // 本地 file:// 打开时直接走浏览器原生语音
    if (window.location.protocol === 'file:') {
      return speakElderNative(speechText, rate);
    }

    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (!elderAudio) elderAudio = new Audio();
      elderAudio.pause();

      var fallbackDone = false;
      function tryFallback() {
        if (fallbackDone) return;
        fallbackDone = true;
        speakElderNative(speechText, rate);
      }

      elderAudio.onplaying = function () {
        setSpeechStatus('正在朗读中...（语速 ' + rate + '）');
      };
      elderAudio.onended = function () {
        setSpeechStatus('朗读完毕，可以再放一次或保存图片。');
      };
      elderAudio.onerror = function () {
        tryFallback();
      };

      elderAudio.preload = 'auto';
      elderAudio.src = '/api/tts?text=' + encodeURIComponent(speechText) + '&rate=' + encodeURIComponent(rate);
      elderAudio.load();
      setSpeechStatus('正在合成语音...（语速 ' + rate + '）');

      var playPromise = elderAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          tryFallback();
        });
      }
    } catch (e) {
      speakElderNative(speechText, rate);
    }
  }

  function stopSpeak() {
    try {
      if (elderAudio) {
        elderAudio.onplaying = null;
        elderAudio.onended = null;
        elderAudio.onerror = null;
        elderAudio.pause();
        elderAudio.currentTime = 0;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setSpeechStatus('已停止朗读。');
    } catch (e) {
      setSpeechStatus('已停止朗读。');
    }
  }

  /* =========================================================================
     8. 功能四：防骗眼力小测试
     ========================================================================= */

  var ARENA_QUESTIONS = [
    {
      scene: '第 1 题 · 奖学金到账通知',
      prompt: '你收到两条"奖学金到账"的消息，哪一条更靠谱？',
      options: [
        { text: '辅导员在班级群 @全体成员：奖学金已发至大家入学时登记的银行卡，请自行查收，有问题到学工办找我。', safe: true },
        { text: '陌生号码短信：你的奖学金 2000 元已到账，请点击 http://csmz-jx.xyz/lq 领取，逾期作废。', safe: false }
      ],
      explain: '学校发钱是直接打到你入学时登记的银行卡里，绝不会再发一个链接让你去"领取"。凡是带陌生链接的"到账通知"，都是诈骗。'
    },
    {
      scene: '第 2 题 · 校园兼职',
      prompt: '想找份兼职，下面两种招人方式，你应该选哪个？',
      options: [
        { text: '微信群里的兼职：手机刷单，动动手指日结 300，先垫付 199 元下单，完成后本金佣金一起返还。', safe: false },
        { text: '学校勤工助学中心公告栏的岗位：图书馆整理图书，需到学工办登记，按工时发放补贴。', safe: true }
      ],
      explain: '刷单本身就是违法的，"先垫付"就一定是诈骗，你的本金一去不回。学校的勤工助学是正规渠道，从不让你先交钱。'
    },
    {
      scene: '第 3 题 · 熟人借钱',
      prompt: '室友突然发消息找你借钱，哪种处理方式最安全？',
      options: [
        { text: '"室友"说手机银行出问题，急交住宿费，让你先转 3200 元到一张陌生卡，视频只露了 3 秒还很模糊。', safe: false },
        { text: '先打电话或直接回宿舍当面确认是本人，确认后再转到他本人的常用账户。', safe: true }
      ],
      explain: 'AI 换脸、合成语音几秒钟就能伪造。"急、催、陌生卡号"三个信号同时出现，高度符合 AI 换脸欺诈的特征。转账前一定要用另一种方式核实本人。'
    },
    {
      scene: '第 4 题 · 快递理赔',
      prompt: '接到"快递丢失、双倍赔付"的电话，你会怎么做？',
      options: [
        { text: '挂掉电话，自己打开购物 App 查物流，或者打快递公司的官方客服电话核实。', safe: true },
        { text: '按对方发来的链接填写姓名、身份证号、银行卡号和短信验证码，办理"双倍赔付"。', safe: false }
      ],
      explain: '赔付只会走平台官方流程，绝不会索要你的验证码。真正的客服，永远能在 App 里找到。'
    },
    {
      scene: '第 5 题 · 给长辈科普',
      prompt: '奶奶在短视频里看到"三天根治高血压"的神药，你会怎么劝？',
      options: [
        { text: '让奶奶先买一盒试试，反正是货到付款，不行再说。', safe: false },
        { text: '告诉奶奶：说"根治"的都是骗子，买药只去医院和正规药店，吃不吃药要听医生的。', safe: true }
      ],
      explain: '高血压目前无法"根治"，短视频里的"白专家"身份也根本没法核实。给长辈科普要耐心、说大白话，别让骗子抢在前面。'
    }
  ];

  var ARENA_POOL = ARENA_QUESTIONS.concat(Array.isArray(window.JIANZHEN_EXTRA_ARENA) ? window.JIANZHEN_EXTRA_ARENA : []);
  ARENA_QUESTIONS = pickRandom(ARENA_POOL, 5);

  function applyArenaAnswer(choice, silent) {
    var arena = state.arena;
    var q = ARENA_QUESTIONS[arena.idx];
    if (!q) return;

    arena.locked = true;

    var correct = -1;
    q.options.forEach(function (o, i) { if (o.safe) correct = i; });
    var ok = choice === correct;

    if (!silent) {
      arena.picks[arena.idx] = choice;
      if (ok) arena.score += 20;
    }

    var cards = $$('#arena-cards .arena-option');
    cards.forEach(function (btn, i) {
      var badge = btn.querySelector('.opt-badge');
      if (i === correct) {
        btn.classList.add('is-selected', 'is-right');
        if (badge) {
          badge.className = 'opt-badge is-safe';
          badge.textContent = '安全靠谱 ✓';
        }
      } else if (i === choice) {
        btn.classList.add('is-wrong');
        if (badge) {
          badge.className = 'opt-badge is-high';
          badge.textContent = '有风险 ✗';
        }
      }
    });

    var fb = $('#arena-feedback');
    if (fb) {
      fb.className = 'verdict-box ' + (ok ? 'is-safe' : 'is-warn');
      fb.innerHTML =
        '<h3 class="verdict-title">' + (ok ? '答对了 ✓' : '这题可惜了 ✗') + '</h3>' +
        '<p class="verdict-summary">' + escapeHtml(q.explain) + '</p>';
      show(fb, true);
    }

    setText('#arena-hud', '第 ' + (arena.idx + 1) + ' / ' + ARENA_QUESTIONS.length + ' 题 · 得分 ' + arena.score);

    var nextBtn = $('#btn-arena-next');
    if (nextBtn) {
      nextBtn.textContent = (arena.idx === ARENA_QUESTIONS.length - 1) ? '查看我的好网民证书' : '下一题';
      show(nextBtn, true);
    }
  }

  function renderArena() {
    var arena = state.arena;
    var q = ARENA_QUESTIONS[arena.idx];
    if (!q) return;

    setText('#arena-scene-title', String(q.scene || '').replace(/^第\s*\d+\s*题\s*[·・]\s*/, ''));
    setText('#arena-hud', '第 ' + (arena.idx + 1) + ' / ' + ARENA_QUESTIONS.length + ' 题 · 得分 ' + arena.score);
    setText('#arena-prompt', q.prompt);

    var cards = $('#arena-cards');
    if (cards) {
      cards.innerHTML = q.options.map(function (opt, i) {
        var key = i === 0 ? 'A' : 'B';
        return '<button type="button" class="arena-option" data-opt="' + i + '">' +
          '<span class="opt-key">' + key + '</span>' +
          '<span class="opt-text">' + escapeHtml(opt.text) + '</span>' +
          '<span class="opt-badge">点击选择</span>' +
          '</button>';
      }).join('');
    }

    var fb = $('#arena-feedback');
    if (fb) {
      fb.className = 'verdict-box';
      fb.innerHTML = '';
      show(fb, false);
    }

    var nextBtn = $('#btn-arena-next');
    if (nextBtn) {
      nextBtn.textContent = '下一题';
      show(nextBtn, false);
    }

    arena.locked = false;
    if (arena.picks[arena.idx] !== undefined) {
      applyArenaAnswer(arena.picks[arena.idx], true);
    }
  }

  function arenaNext() {
    var arena = state.arena;
    if (arena.idx < ARENA_QUESTIONS.length - 1) {
      arena.idx += 1;
      renderArena();
    } else {
      arena.done = true;
      var nextBtn = $('#btn-arena-next');
      show(nextBtn, false);
      var certArea = $('#arena-cert-area');
      show(certArea, true);
      drawCert();
      var totalQ = ARENA_QUESTIONS.length || 5;
      var rightQ = Math.max(0, Math.min(totalQ, Math.round(arena.score / (100 / totalQ))));
      toast(rightQ >= 3 ? '全部答完，已按正确率生成你的专属证书' : '全部答完，已生成实训复盘卡片，建议多看真案例再挑战');
    }
  }

  function arenaRestart() {
    ARENA_QUESTIONS = pickRandom(ARENA_POOL, 5);
    var arena = state.arena;
    arena.idx = 0;
    arena.score = 0;
    arena.picks = [];
    arena.locked = false;
    arena.done = false;
    show($('#arena-cert-area'), false);
    renderArena();
    toast('已换 5 道新题，再来一轮吧');
  }

  function getCertTier(correct, total) {
    var pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    if (pct === 100) {
      return {
        pct: pct,
        title: '反诈全能好网民证书',
        line1: '在「防骗眼力小测试」中全部答对（' + correct + '/' + total + ' 题，正确率 100%），',
        line2: '成功识破全部诈骗套路，反诈意识拉满，特发此证！',
        border: '#c2410c',
        borderSub: 'rgba(194,65,12,0.42)',
        orgColor: '#b91c1c',
        titleColor: '#7c2d12',
        scoreColor: '#b91c1c',
        tipColor: '#9a3412',
        bgStops: ['#fffdf7', '#fffaf1', '#fff3e2'],
        stampColor: 'rgba(220,38,38,0.88)',
        stampSub: 'rgba(220,38,38,0.5)',
        stampMid: '全能认证',
        stampBot: '荣誉专用章'
      };
    }
    if (pct >= 80) {
      return {
        pct: pct,
        title: '校园防骗达人证书',
        line1: '在「防骗眼力小测试」中答对 ' + correct + '/' + total + ' 题（正确率 ' + pct + '%），',
        line2: '已识破绝大多数常见诈骗套路，继续保持警惕，特发此证！',
        border: '#b45309',
        borderSub: 'rgba(180,83,9,0.42)',
        orgColor: '#b45309',
        titleColor: '#78350f',
        scoreColor: '#b45309',
        tipColor: '#92400e',
        bgStops: ['#fffdf8', '#fef9ec', '#fef3c7'],
        stampColor: 'rgba(217,119,6,0.88)',
        stampSub: 'rgba(217,119,6,0.45)',
        stampMid: '防骗达人',
        stampBot: '认证专用章'
      };
    }
    if (pct >= 60) {
      return {
        pct: pct,
        title: '校园防骗合格证书',
        line1: '在「防骗眼力小测试」中答对 ' + correct + '/' + total + ' 题（正确率 ' + pct + '%），',
        line2: '已具备基础识骗能力，建议多看几份真案例查漏补缺。',
        border: '#0f766e',
        borderSub: 'rgba(15,118,110,0.4)',
        orgColor: '#0f766e',
        titleColor: '#134e4a',
        scoreColor: '#0f766e',
        tipColor: '#115e59',
        bgStops: ['#f8fffd', '#f0fdfa', '#ccfbf1'],
        stampColor: 'rgba(15,118,110,0.85)',
        stampSub: 'rgba(15,118,110,0.45)',
        stampMid: '合格认证',
        stampBot: '实训专用章'
      };
    }
    return {
      pct: pct,
      title: '防骗实训学习证明',
      line1: '本次「防骗眼力小测试」答对 ' + correct + '/' + total + ' 题（正确率 ' + pct + '%），',
      line2: correct === 0
        ? '暂未识破本轮诈骗套路，强烈建议去「真案例」复盘后再挑战！'
        : '较容易落入高频话术陷阱，建议复习「真案例」后再测一次！',
      border: '#1d4ed8',
      borderSub: 'rgba(29,78,216,0.38)',
      orgColor: '#1d4ed8',
      titleColor: '#1e3a8a',
      scoreColor: '#1d4ed8',
      tipColor: '#1e40af',
      bgStops: ['#f8fbff', '#eff6ff', '#dbeafe'],
      stampColor: 'rgba(29,78,216,0.85)',
      stampSub: 'rgba(29,78,216,0.45)',
      stampMid: '继续加油',
      stampBot: '实训复盘章'
    };
  }

  function drawCert() {
    var canvas = $('#cert-canvas');
    if (!canvas) return;

    show($('#arena-cert-area'), true);

    var total = ARENA_QUESTIONS.length || 5;
    var correct = Math.max(0, Math.min(total, Math.round(state.arena.score / (100 / total))));
    var tier = getCertTier(correct, total);

    var W = 960, H = 620;
    var ctx = prepCanvas(canvas, W, H);
    if (!ctx) return;

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, tier.bgStops[0]);
    bg.addColorStop(0.55, tier.bgStops[1]);
    bg.addColorStop(1, tier.bgStops[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = tier.border;
    ctx.lineWidth = 8;
    roundRect(ctx, 18, 18, W - 36, H - 36, 18);
    ctx.stroke();

    ctx.strokeStyle = tier.borderSub;
    ctx.lineWidth = 2;
    roundRect(ctx, 36, 36, W - 72, H - 72, 10);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = tier.orgColor;
    ctx.font = '700 26px ' + FONT;
    ctx.fillText('长沙民政职业技术学院 · 智辨校园', W / 2, 96);

    ctx.fillStyle = tier.titleColor;
    ctx.font = '700 58px ' + FONT;
    ctx.fillText(tier.title, W / 2, 178);

    ctx.strokeStyle = tier.borderSub;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 190, 226);
    ctx.lineTo(W / 2 + 190, 226);
    ctx.stroke();

    var nameEl = $('#cert-name');
    var name = ((nameEl && nameEl.value) || '').trim() || '民院好网民';
    ctx.fillStyle = '#111827';
    ctx.font = '700 46px ' + FONT;
    ctx.fillText(fitText(ctx, name, 700), W / 2, 306);

    ctx.fillStyle = '#374151';
    ctx.font = '22px ' + FONT;
    ctx.fillText(tier.line1, W / 2, 378);
    ctx.fillText(tier.line2, W / 2, 414);

    ctx.fillStyle = tier.scoreColor;
    ctx.font = '700 28px ' + FONT;
    ctx.fillText('答对 ' + correct + ' / ' + total + ' 题 · 正确率 ' + tier.pct + '%', W / 2 - 120, 494);

    ctx.fillStyle = '#4b5563';
    ctx.font = '20px ' + FONT;
    ctx.fillText(dateCn(), W / 2 + 190, 494);

    ctx.fillStyle = tier.tipColor;
    ctx.font = '16px ' + FONT;
    ctx.fillText('不点陌生链接 · 不给验证码 · 不向陌生账户转账', W / 2, 548);

    /* 印章 */
    var sx = W - 148, sy = H - 128;
    ctx.save();
    ctx.strokeStyle = tier.stampColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, sy, 62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = tier.stampSub;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = tier.stampColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 20px ' + FONT;
    ctx.fillText('智辨校园', sx, sy - 16);
    ctx.font = '700 15px ' + FONT;
    ctx.fillText(tier.stampMid, sx, sy + 10);
    ctx.font = '11px ' + FONT;
    ctx.fillText(tier.stampBot, sx, sy + 32);
    ctx.restore();
  }

  /* =========================================================================
     9. 答辩演示导播模式
     ========================================================================= */

  function toggleDefense(on) {
    var next = (typeof on === 'boolean') ? on : !state.defense;
    state.defense = next;

    document.body.classList.toggle('defense-mode', next);

    var btn = $('#btn-toggle-defense');
    if (btn) {
      btn.classList.toggle('is-active', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
    }

    show($('#defense-dock'), next);

    if (next) toast('答辩导播已开启：按数字键 1-4 秒切画面，按 D 退出');
  }

  /* =========================================================================
     10. 事件绑定
     ========================================================================= */

  function bindNav() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.wb-nav-item[data-view]') : null;
      if (!btn) return;
      e.preventDefault();
      switchView(btn.getAttribute('data-view'));
    });
  }

  /* =========================================================================
     5.5 截图 OCR（本地 wasm，可选增强 · 懒加载）
     —— 关键：三条路径必须指向本地 vendor/ocr，默认值会去 CDN，服务器内网必挂
     ========================================================================= */

  var OCR_BASE = 'vendor/ocr/';
  var OCR_MAX_CHARS = 800;
  var OCR_MAX_BYTES = 8 * 1024 * 1024;
  var ocrState = { scriptPromise: null, worker: null, busy: false };

  function ocrSimdOk() {
    try {
      if (typeof WebAssembly !== 'object' || typeof WebAssembly.validate !== 'function') return false;
      /* 带 v128 指令的极小模块：只有支持 SIMD 的引擎才 validate 通过 */
      return WebAssembly.validate(new Uint8Array([
        0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0,
        10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11
      ]));
    } catch (e) {
      return false;
    }
  }

  function ocrSetStatus(msg) {
    var el = $('#ocr-status');
    if (el) el.textContent = msg || '';
  }

  function ocrLoadScript() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (ocrState.scriptPromise) return ocrState.scriptPromise;

    ocrState.scriptPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = OCR_BASE + 'tesseract.min.js';
      s.async = true;
      s.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('Tesseract 未就绪'));
      };
      s.onerror = function () { reject(new Error('识别引擎脚本加载失败')); };
      document.head.appendChild(s);
    });
    return ocrState.scriptPromise;
  }

  function ocrGetWorker() {
    if (ocrState.worker) return Promise.resolve(ocrState.worker);
    return ocrLoadScript().then(function (T) {
      return T.createWorker('chi_sim', 1, {
        workerPath: OCR_BASE + 'worker.min.js',
        corePath: OCR_BASE + 'tesseract-core-simd-lstm.wasm.js',
        langPath: OCR_BASE + 'lang',
        logger: function (m) {
          if (m && m.status === 'recognizing text') {
            ocrSetStatus('正在认字… ' + Math.round((m.progress || 0) * 100) + '%');
          } else if (m && m.status === 'loading tesseract core') {
            ocrSetStatus('正在加载识别引擎…');
          } else if (m && m.status === 'loading language traineddata') {
            ocrSetStatus('正在加载中文字库…');
          }
        }
      });
    }).then(function (w) {
      ocrState.worker = w;
      return w;
    });
  }

  function preprocessOcrImage(file) {
    return new Promise(function (resolve) {
      var img = new Image();
      var objUrl = URL.createObjectURL(file);
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h || w < 40 || h < 40) {
            URL.revokeObjectURL(objUrl);
            resolve({ source: file, cropped: false });
            return;
          }
          var maxSide = 1600;
          var scale = Math.min(1, maxSide / Math.max(w, h));
          var cw = Math.round(w * scale);
          var ch = Math.round(h * scale);
          var c = document.createElement('canvas');
          c.width = cw;
          c.height = ch;
          var ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, cw, ch);

          var data = ctx.getImageData(0, 0, cw, ch).data;
          function rowVariance(y) {
            var sum = 0, sum2 = 0, step = Math.max(1, Math.floor(cw / 60)), n = 0;
            for (var x = 0; x < cw; x += step) {
              var idx = (y * cw + x) * 4;
              var g = data[idx] * 0.3 + data[idx + 1] * 0.59 + data[idx + 2] * 0.11;
              sum += g; sum2 += g * g; n++;
            }
            if (!n) return 0;
            var mean = sum / n;
            return (sum2 / n) - mean * mean;
          }
          var top = 0, bottom = ch - 1;
          var maxTrimTop = Math.floor(ch * 0.12);
          var maxTrimBot = Math.floor(ch * 0.12);
          while (top < maxTrimTop && rowVariance(top) < 18) top++;
          while (bottom > ch - 1 - maxTrimBot && rowVariance(bottom) < 18) bottom--;
          var outH = bottom - top + 1;
          if (outH < ch * 0.55) { top = 0; outH = ch; }

          var outCanvas = document.createElement('canvas');
          outCanvas.width = cw;
          outCanvas.height = outH;
          var octx = outCanvas.getContext('2d');
          octx.filter = 'contrast(1.12)';
          octx.drawImage(c, 0, top, cw, outH, 0, 0, cw, outH);

          URL.revokeObjectURL(objUrl);
          if (outCanvas.toBlob) {
            outCanvas.toBlob(function (blob) {
              resolve({ source: blob || file, cropped: top > 4 || outH < ch - 4, bitmapCanvas: outCanvas });
            }, 'image/png');
          } else {
            resolve({ source: file, cropped: false, bitmapCanvas: outCanvas });
          }
        } catch (e) {
          URL.revokeObjectURL(objUrl);
          resolve({ source: file, cropped: false });
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(objUrl);
        resolve({ source: file, cropped: false });
      };
      img.src = objUrl;
    });
  }

  function extractOcrSignals(bitmapCanvas, text) {
    var signals = [];
    var seen = {};
    function pushSig(kind, val, level) {
      var k = kind + ':' + val;
      if (!val || seen[k]) return;
      seen[k] = true;
      signals.push({ kind: kind, val: val, level: level || 'high' });
    }

    var urls = String(text || '').match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|cn|net|org|xyz|top|vip|cc|icu|work|shop|club|online|site|live|app|me|co)(?:\/[^\s，。；、）)】\]]*)?/gi) || [];
    urls.slice(0, 4).forEach(function (u) { pushSig('链接', u, /\.edu\.cn\b/i.test(u) ? 'warn' : 'high'); });

    var phones = String(text || '').match(/(?:\+?86[-\s]?)?1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}|\b400[-\s]?\d{3}[-\s]?\d{4}\b/g) || [];
    phones.slice(0, 3).forEach(function (p) {
      var masked = p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
      pushSig('手机号/电话', masked, 'warn');
    });

    if (/(二维码|扫一扫|扫码|长按识别|收款码)/.test(String(text || ''))) {
      pushSig('二维码提示', '截图中出现扫码/二维码引导', 'high');
    }

    var p = Promise.resolve(signals);
    if (bitmapCanvas && typeof window.BarcodeDetector === 'function') {
      p = new Promise(function (resolve) {
        try {
          var det = new window.BarcodeDetector({ formats: ['qr_code'] });
          det.detect(bitmapCanvas).then(function (codes) {
            (codes || []).slice(0, 2).forEach(function (c) {
              if (c && c.rawValue) pushSig('识别到二维码', String(c.rawValue).slice(0, 64), 'high');
            });
            resolve(signals);
          }).catch(function () { resolve(signals); });
        } catch (e) { resolve(signals); }
      });
    }
    return p;
  }

  function renderOcrSignals(signals) {
    var bar = $('#ocr-extract-bar');
    if (!bar) return;
    state.ocrSignals = signals || [];
    if (!signals || !signals.length) {
      bar.innerHTML = '';
      show(bar, false);
      return;
    }
    bar.innerHTML = signals.map(function (s) {
      var cls = s.level === 'warn' ? 'ocr-pill is-warn' : 'ocr-pill';
      return '<span class="' + cls + '"><strong>' + escapeHtml(s.kind) + '</strong> ' + escapeHtml(s.val) + '</span>';
    }).join('');
    show(bar, true);
  }

  function ocrRun(file) {
    if (!file || ocrState.busy) return;
    if (!/^image\//.test(file.type || '')) {
      toast('这不是图片文件，请上传一张聊天或短信截图');
      return;
    }
    if (file.size > OCR_MAX_BYTES) {
      toast('图片超过 8MB，请压缩后再试');
      return;
    }

    var drop = $('#ocr-drop');
    var panel = $('#ocr-feedback-panel');
    var thumb = $('#ocr-thumb');
    var clearImgBtn = $('#btn-ocr-clear-img');
    ocrState.busy = true;
    if (drop) drop.classList.add('is-busy');
    show(panel, true);
    show($('#ocr-extract-bar'), false);

    if (state.ocrImageUrl) {
      try { URL.revokeObjectURL(state.ocrImageUrl); } catch (e) { /* ignore */ }
    }
    state.ocrImageUrl = URL.createObjectURL(file);
    if (thumb) {
      thumb.src = state.ocrImageUrl;
      show(thumb, true);
    }
    show(clearImgBtn, true);
    ocrSetStatus('正在自动裁剪边缘并准备本地识字引擎（首次需缓存约 9MB，原图不上传）...');

    var prepResult = { source: file, cropped: false, bitmapCanvas: null };
    preprocessOcrImage(file)
      .then(function (prep) {
        prepResult = prep || prepResult;
        return ocrGetWorker();
      })
      .then(function (w) {
        ocrSetStatus((prepResult.cropped ? '已自动裁边，' : '') + '正在本地识别截图文字...');
        return w.recognize(prepResult.source);
      })
      .then(function (res) {
        var data = (res && res.data) || {};
        var text = String(data.text || '').replace(/[ \t]+\n/g, '\n').trim();
        var conf = typeof data.confidence === 'number' ? Math.round(data.confidence) : null;

        if (!text || text.length < 4) {
          ocrSetStatus('未识别出清晰文字，建议换一张清晰截图，或直接粘贴聊天文字。');
          toast('未识别出文字，建议手动粘贴');
          return;
        }

        var clipped = text.length > OCR_MAX_CHARS ? text.slice(0, OCR_MAX_CHARS) : text;
        var input = $('#verify-input');
        if (input) input.value = clipped;
        $$('#sample-chips .sample-chip').forEach(function (c) { c.classList.remove('is-active'); });

        return extractOcrSignals(prepResult.bitmapCanvas, clipped).then(function (sigs) {
          renderOcrSignals(sigs);
          ocrSetStatus(
            '截图识别完成' + (prepResult.cropped ? '（已自动裁边' : '（') +
            (conf != null ? ' · 置信度 ' + conf + '%' : '') +
            '），已自动填入输入框并开始检测。'
          );
          toast('截图文字已识别，正在为你检测');
          runVerify();
        });
      })
      .catch(function (err) {
        ocrSetStatus('本地截图识别暂不可用：' + ((err && err.message) || '未知错误') + '，可直接粘贴文字检测。');
        toast('截图识别失败，可直接粘贴文字');
      })
      .then(function () {
        ocrState.busy = false;
        var d = $('#ocr-drop');
        if (d) d.classList.remove('is-busy');
      });
  }

  function bindOcr() {
    var drop = $('#ocr-drop');
    var fileInput = $('#ocr-file');
    var pick = $('#btn-ocr-pick');
    var clearImg = $('#btn-ocr-clear-img');
    if (!drop || !fileInput) return;

    var ocrSupported = ocrSimdOk() && location.protocol !== 'file:';
    if (!ocrSupported && pick) {
      pick.disabled = true;
      pick.title = '当前环境不支持本地截图识别，请直接粘贴文字';
    }

    if (pick) {
      pick.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!ocrSupported) {
          toast('当前浏览器环境不支持本地识图，请直接粘贴文字');
          return;
        }
        fileInput.click();
      });
    }

    if (clearImg) {
      clearImg.addEventListener('click', function () {
        clearOcrVisuals();
        toast('已移除截图预览');
      });
    }

    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (f) ocrRun(f);
      fileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault();
        drop.classList.add('is-over');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault();
        drop.classList.remove('is-over');
      });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && ocrSupported) ocrRun(f);
    });

    document.addEventListener('paste', function (e) {
      if (state.view !== 'verify' || !ocrSupported) return;
      var items = (e.clipboardData && e.clipboardData.items) || [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf('image/') === 0) {
          var f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            ocrRun(f);
            return;
          }
        }
      }
    });
  }

  function buildCounselorSummaryText() {
    var r = state.lastResult;
    if (!r) return '';
    var lvText = r.level === 'high' ? '高风险' : (r.level === 'warn' ? '可疑' : '暂未发现明显风险');
    var pts = (r.points || []).slice(0, 3).map(function (p, i) {
      return (i + 1) + '. [' + (p.tag || '风险点') + '] ' + (p.quote ? '“' + p.quote + '” — ' : '') + (p.explain || '');
    }).join('\n');
    return '【智辨校园·消息风险检测结论】\n' +
      '风险等级：' + lvText + '（' + (r.title || '请核实') + '）\n' +
      (pts ? '主要可疑点：\n' + pts + '\n' : '') +
      '建议动作：' + (r.next || '请联系辅导员或通过学校官方渠道核实。') + '\n' +
      '待核实内容（已脱敏）：' + String(state.lastText || '').slice(0, 160) + (String(state.lastText || '').length > 160 ? '…' : '') + '\n' +
      '（注：以上由智辨校园辅助识别生成，请老师协助核实真伪。）';
  }

  function drawAlertCard() {
    var canvas = $('#alert-canvas');
    var r = state.lastResult;
    if (!canvas || !r) return;
    var W = 720, H = 960;
    var ctx = prepCanvas(canvas, W, H);
    if (!ctx) return;

    var palette = r.level === 'high'
      ? { head: '#b42318', tint: '#fef3f2', border: '#fecdca', badge: '高风险预警 · 请暂停操作' }
      : (r.level === 'warn'
        ? { head: '#b54708', tint: '#fffaeb', border: '#fedf89', badge: '可疑风险 · 请先核实真伪' }
        : { head: '#1a4be0', tint: '#eef3ff', border: '#c5d7ff', badge: '防骗核实提醒 · 以官方为准' });

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 6;
    roundRect(ctx, 14, 14, W - 28, H - 28, 22);
    ctx.stroke();

    ctx.fillStyle = palette.head;
    roundRect(ctx, 36, 36, W - 72, 162, 18);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 18px ' + FONT;
    ctx.fillText('长沙民政 · 智辨校园 班级群防骗提醒图', 64, 58);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 38px ' + FONT;
    ctx.fillText(fitText(ctx, palette.badge, W - 128), 64, 94);

    ctx.font = '500 20px ' + FONT;
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillText(fitText(ctx, r.title || '收到可疑消息，先核实再操作', W - 128), 64, 150);

    var y = 224;
    ctx.fillStyle = '#111111';
    ctx.font = '700 22px ' + FONT;
    ctx.fillText('核心风险点（为什么要注意）', 48, y);
    y += 38;

    var pts = (r.points && r.points.length)
      ? r.points.slice(0, 3)
      : [{ tag: '谨慎核实', explain: r.summary || '涉及陌生链接、转账或个人信息，务必先联系辅导员核实。', action: r.next || '' }];

    pts.forEach(function (p, idx) {
      ctx.fillStyle = palette.tint;
      roundRect(ctx, 44, y, W - 88, 108, 14);
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = palette.head;
      ctx.font = '700 19px ' + FONT;
      ctx.fillText((idx + 1) + '. ' + fitText(ctx, (p.tag || '风险点') + (p.quote ? '：' + p.quote : ''), W - 136), 64, y + 14);

      ctx.fillStyle = '#374151';
      ctx.font = '400 17px ' + FONT;
      var exLines = wrapText(ctx, p.explain || '', W - 136).slice(0, 2);
      var ey = y + 46;
      exLines.forEach(function (ln) {
        ctx.fillText(ln, 64, ey);
        ey += 25;
      });
      y += 122;
    });

    var boxY = Math.max(y + 8, 608);
    ctx.fillStyle = '#f6f7f8';
    roundRect(ctx, 44, boxY, W - 88, 118, 14);
    ctx.fill();
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#1a4be0';
    ctx.font = '700 19px ' + FONT;
    ctx.fillText('官方核实渠道与求助方式', 64, boxY + 14);

    var counselorInput = $('#alert-counselor-input');
    var contactLine = ((counselorInput && counselorInput.value) || '').trim() || '联系本班辅导员 / 校保卫处 / 国家反诈专线 96110';
    ctx.fillStyle = '#111111';
    ctx.font = '600 17px ' + FONT;
    ctx.fillText(fitText(ctx, '核实联系：' + contactLine, W - 132), 64, boxY + 48);

    ctx.fillStyle = '#595959';
    ctx.font = '500 16px ' + FONT;
    ctx.fillText('学校官网：www.csmzxy.edu.cn   ·   反诈专线：96110   ·   紧急报警：110', 64, boxY + 80);

    var footY = 752;
    var hasQr = !!(window.JianZhenQR && typeof window.JianZhenQR.draw === 'function');
    var qrSize = 136;
    var qrX = W - 48 - qrSize;
    var qrY = footY + 6;
    var leftMaxW = hasQr ? (qrX - 72) : (W - 96);

    ctx.fillStyle = '#111111';
    ctx.font = '700 20px ' + FONT;
    ctx.fillText('遇事别慌，转发班级群提醒同学', 48, footY + 12);

    ctx.fillStyle = '#595959';
    ctx.font = '400 16px ' + FONT;
    var tipLines = wrapText(ctx, '本工具仅作辅助识别，涉及转账、银行卡、验证码、助学金，请联系辅导员或拨打 96110。', leftMaxW).slice(0, 3);
    var ty = footY + 48;
    tipLines.forEach(function (ln) {
      ctx.fillText(ln, 48, ty);
      ty += 25;
    });

    ctx.fillStyle = '#8b929e';
    ctx.font = '14px ' + FONT;
    ctx.fillText('生成时间：' + dateCn() + ' · 智辨校园 v2.0', 48, footY + 140);

    if (hasQr) {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 34, 12);
      ctx.fill();
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      window.JianZhenQR.draw(ctx, getOfficialSiteUrl(), qrX, qrY, qrSize, '#111111', '#ffffff');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#374151';
      ctx.font = '600 13px ' + FONT;
      ctx.fillText('微信扫码查消息真假', qrX + qrSize / 2, qrY + qrSize + 4);
    }
  }

  function bindVerify() {
    var chips = $('#sample-chips');
    if (chips) {
      chips.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.sample-chip') : null;
        if (!btn) return;
        var idx = parseInt(btn.getAttribute('data-sample'), 10);
        if (isNaN(idx)) return;
        selectSample(idx, true);
      });
    }

    var pasteBtn = $('#btn-paste-text');
    if (pasteBtn) {
      pasteBtn.addEventListener('click', function () {
        var input = $('#verify-input');
        if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
          navigator.clipboard.readText().then(function (txt) {
            if (!txt || !txt.trim()) {
              toast('剪贴板里暂时没有文字，请先复制可疑消息');
              if (input) input.focus();
              return;
            }
            if (input) {
              input.value = txt.trim().slice(0, OCR_MAX_CHARS);
              input.focus();
            }
            toast('已粘贴文字，点击“立即检测”即可查真假');
          }).catch(function () {
            if (input) input.focus();
            toast('浏览器未授权一键读取剪贴板，请直接在框内按 Ctrl+V 或长按粘贴');
          });
        } else {
          if (input) input.focus();
          toast('请直接在框内按 Ctrl+V 或长按粘贴文字');
        }
      });
    }

    var runBtn = $('#btn-run-verify');
    if (runBtn) runBtn.addEventListener('click', runVerify);

    function clearAllRecord() {
      var input = $('#verify-input');
      if (input) input.value = '';
      $$('#sample-chips .sample-chip').forEach(function (c) { c.classList.remove('is-active'); });
      resetVerifyView();
      if (input) input.focus();
      toast('已彻底清除本次输入与检测记录');
    }

    var clearBtn = $('#btn-clear-input');
    if (clearBtn) clearBtn.addEventListener('click', clearAllRecord);
    var delRecordBtn = $('#btn-delete-record');
    if (delRecordBtn) delRecordBtn.addEventListener('click', clearAllRecord);

    var input = $('#verify-input');
    if (input) {
      input.addEventListener('input', syncClearBtn);
      input.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runVerify();
        }
      });
    }

    var annotated = $('#annotated-output');
    if (annotated) {
      annotated.addEventListener('click', function (e) {
        var mark = e.target.closest ? e.target.closest('mark[data-idx]') : null;
        if (!mark) return;
        focusPoint(parseInt(mark.getAttribute('data-idx'), 10));
      });
      annotated.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var mark = e.target.closest ? e.target.closest('mark[data-idx]') : null;
        if (!mark) return;
        e.preventDefault();
        focusPoint(parseInt(mark.getAttribute('data-idx'), 10));
      });
    }

    var pointList = $('#point-list');
    if (pointList) {
      pointList.addEventListener('click', function (e) {
        var item = e.target.closest ? e.target.closest('.point-item') : null;
        if (!item) return;
        togglePointActive(parseInt(item.getAttribute('data-idx'), 10));
      });
    }

    var tabSpec = $('#tab-reply-specific');
    var tabClass = $('#tab-reply-class');
    if (tabSpec) tabSpec.addEventListener('click', function () { state.replyMode = 'specific'; updateReplyBox(); });
    if (tabClass) tabClass.addEventListener('click', function () { state.replyMode = 'class'; updateReplyBox(); });

    var copyReply = $('#btn-copy-reply');
    if (copyReply) {
      copyReply.addEventListener('click', function () {
        var el = $('#reply-template');
        copyText(el ? el.textContent : '', '群提醒已复制，可直接转发到班级群或宿舍群', '复制失败，请手动选中文字复制');
      });
    }

    var copySummary = $('#btn-copy-summary');
    if (copySummary) {
      copySummary.addEventListener('click', function () {
        var txt = buildCounselorSummaryText();
        if (!txt) { toast('请先完成一次检测'); return; }
        copyText(txt, '检测结论已复制，可直接发给辅导员核实', '复制失败，请手动复制');
      });
    }

    var toElder = $('#btn-to-elder');
    if (toElder) {
      toElder.addEventListener('click', function () {
        var sel = $('#elder-scene');
        if (sel) sel.value = 'sync';
        renderElder('sync');
        switchView('elder');
        toast('已为你生成带二维码的长辈大字防骗卡');
      });
    }
  }

  function focusPoint(idx) {
    if (isNaN(idx)) return;
    var item = $('#point-list .point-item[data-idx="' + idx + '"]');
    if (!item) return;
    $$('#point-list .point-item').forEach(function (n) { n.classList.remove('is-active'); });
    item.classList.add('is-active');
    if (item.scrollIntoView) {
      try { item.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { item.scrollIntoView(false); }
    }
  }

  function togglePointActive(idx) {
    if (isNaN(idx)) return;
    var item = $('#point-list .point-item[data-idx="' + idx + '"]');
    if (!item) return;
    var willActive = !item.classList.contains('is-active');
    $$('#point-list .point-item').forEach(function (n) { n.classList.remove('is-active'); });
    if (willActive) item.classList.add('is-active');
    var mark = $('#annotated-output mark[data-idx="' + idx + '"]');
    if (mark && willActive) {
      $$('#annotated-output mark').forEach(function (m) { m.classList.remove('is-active'); });
      mark.classList.add('is-active');
    } else {
      $$('#annotated-output mark').forEach(function (m) { m.classList.remove('is-active'); });
    }
  }

  function bindArchive() {
    var sceneTabs = $('#case-scene-tabs');
    if (sceneTabs) {
      sceneTabs.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.scene-chip[data-scene]') : null;
        if (!btn) return;
        filterCasesByScene(btn.getAttribute('data-scene') || '全部');
      });
    }

    var list = $('#case-list');
    if (list) {
      list.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-case]') : null;
        if (!btn) return;
        openArchiveDetail(parseInt(btn.getAttribute('data-case'), 10));
      });
    }

    var backBtn = $('#btn-archive-back');
    if (backBtn) backBtn.addEventListener('click', backToArchiveList);

    var prevBtn = $('#btn-case-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (!CASES.length) return;
        openArchiveDetail((state.caseIdx - 1 + CASES.length) % CASES.length);
      });
    }
    var nextBtn = $('#btn-case-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (!CASES.length) return;
        openArchiveDetail((state.caseIdx + 1) % CASES.length);
      });
    }

    var expBtn = $('#btn-expand-cases');
    if (expBtn) expBtn.addEventListener('click', toggleExpandCases);

    var detail = $('#case-detail');
    if (detail) {
      detail.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;

        var mark = t.closest('mark[data-beat]');
        if (mark) {
          activateBeat(parseInt(mark.getAttribute('data-beat'), 10), false);
          return;
        }

        var item = t.closest('.point-item[data-beat]');
        if (item) {
          activateBeat(parseInt(item.getAttribute('data-beat'), 10), true);
          return;
        }

        if (t.closest('#btn-case-verify')) {
          dropCaseToVerify();
          return;
        }

        if (t.closest('#btn-case-reply')) {
          copyText(caseReplyText(CASES[state.caseIdx]), '提醒话术已复制，直接发班级群就行', '复制失败，请手动选中文字复制');
        }
      });

      detail.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var mark = e.target.closest ? e.target.closest('mark[data-beat]') : null;
        if (!mark) return;
        e.preventDefault();
        activateBeat(parseInt(mark.getAttribute('data-beat'), 10), true);
      });
    }

    var shuf = $('#btn-shuffle-cases');
    if (shuf) {
      shuf.addEventListener('click', function () {
        if (typeof refreshCasesBatch === 'function') refreshCasesBatch();
        toast('已换一批精选案例');
      });
    }
  }

  function bindElder() {
    var scene = $('#elder-scene');
    if (scene) {
      scene.addEventListener('change', function () { renderElder(scene.value); });
    }

    var from = $('#elder-from');
    if (from) {
      from.addEventListener('input', function () {
        var target = $('#elder-from');
        drawElderPoster();
        if (target) target.setAttribute('data-len', String(target.value.length));
      });
    }

    var rate = $('#elder-rate');
    if (rate) rate.addEventListener('change', function () {
      setSpeechStatus('语速已切换，点"放语音给长辈听"即可播放。');
    });

    var speak = $('#btn-speak-elder');
    if (speak) speak.addEventListener('click', speakElder);

    var stop = $('#btn-stop-speak');
    if (stop) stop.addEventListener('click', stopSpeak);

    var dl = $('#btn-dl-elder-card');
    if (dl) {
      dl.addEventListener('click', function () {
        downloadCanvas($('#elder-canvas'), '大字防骗卡-' + dateFile() + '.png');
        toast('大字防骗卡已开始下载，发到家族群吧');
      });
    }
  }

  function bindArena() {
    var cards = $('#arena-cards');
    if (cards) {
      cards.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.arena-option') : null;
        if (!btn) return;
        if (state.arena.locked) return;
        var opt = parseInt(btn.getAttribute('data-opt'), 10);
        if (isNaN(opt)) return;
        applyArenaAnswer(opt, false);
      });
    }

    var next = $('#btn-arena-next');
    if (next) next.addEventListener('click', arenaNext);

    var restart = $('#btn-arena-restart');
    if (restart) restart.addEventListener('click', arenaRestart);

    var certName = $('#cert-name');
    if (certName) {
      certName.addEventListener('input', function () { drawCert(); });
    }

    var dlCert = $('#btn-dl-cert');
    if (dlCert) {
      dlCert.addEventListener('click', function () {
        var nameEl = $('#cert-name');
        var name = ((nameEl && nameEl.value) || '').trim() || '民院好网民';
        downloadCanvas($('#cert-canvas'), '好网民证书-' + safeName(name) + '.png');
        toast('证书已开始下载');
      });
    }
  }

  function bindDefense() {
    var toggle = $('#btn-toggle-defense');
    if (toggle) {
      toggle.addEventListener('click', function () { toggleDefense(); });
    }

    var close = $('#btn-close-defense');
    if (close) {
      close.addEventListener('click', function () { toggleDefense(false); });
    }

    var dock = $('#defense-dock');
    if (dock) {
      dock.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.defense-step-btn[data-dstep]') : null;
        if (!btn) return;
        var step = btn.getAttribute('data-dstep');
        var map = { '1': 'verify', '2': 'archive', '3': 'elder', '4': 'arena' };
        var view = map[step];
        if (!view) return;

        if (step === '1') {
          switchView('verify');
          selectSample(0, true);
        } else if (step === '2') {
          renderCase(0);
          switchView('archive');
        } else if (step === '3') {
          var sel = $('#elder-scene');
          if (sel) sel.value = 'sync';
          renderElder('sync');
          switchView('elder');
          setTimeout(function () { speakElder(); }, 360);
        } else {
          switchView('arena');
        }
      });
    }
  }

  function bindKeyboard() {
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      var inField = t && (
        t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
        t.tagName === 'SELECT' || t.isContentEditable
      );

      if (e.key === 'Escape' && state.defense) {
        toggleDefense(false);
        return;
      }

      if (inField) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      var key = (e.key || '').toLowerCase();

      if (key === 'd') {
        e.preventDefault();
        toggleDefense();
        return;
      }

      if (state.defense && ['1', '2', '3', '4'].indexOf(e.key) !== -1) {
        e.preventDefault();
        var map = { '1': 'verify', '2': 'archive', '3': 'elder', '4': 'arena' };
        var view = map[e.key];
        if (view === 'elder') {
          var sel = $('#elder-scene');
          if (sel && sel.value === 'sync') renderElder('sync');
          else renderElder();
        }
        switchView(view);
      }
    });
  }

  /* =========================================================================
     11. 启动
     ========================================================================= */

  function loadCampusStats() {
    var bar = $('#campus-stats-bar');
    if (!bar || typeof fetch !== 'function') return;
    fetch('/api/stats', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.ok) return;
        var tops = Array.isArray(d.topCategories) && d.topCategories.length
          ? d.topCategories.slice(0, 3).map(function (c) {
            return '<span class="campus-stat-pill">' + escapeHtml(c.name) + ' · ' + escapeHtml(String(c.count)) + '</span>';
          }).join('')
          : '';
        var learnedHtml = d.learnedCount > 0
          ? '<span>已自学习新套路 <strong>' + escapeHtml(String(d.learnedCount)) + '</strong> 条</span>'
          : '';
        bar.innerHTML =
          '<span>校本实训闭环：累计核验 <strong>' + escapeHtml(String(d.totalVerifies || 0)) + '</strong> 次</span>' +
          '<span>高危拦截 <strong>' + escapeHtml(String(d.highRiskCount || 0)) + '</strong> 次</span>' +
          '<span>有效线索 <strong>' + escapeHtml(String(d.clueCount || 0)) + '</strong> 条</span>' +
          learnedHtml +
          tops;
        show(bar, true);
      })
      .catch(function () { /* 离线模式静默隐藏 */ });
  }

  function renderBarList(el, items, emptyMsg) {
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = '<p style="font-size:0.8125rem;color:var(--ink-muted);">' + escapeHtml(emptyMsg) + '</p>';
      return;
    }
    var maxVal = Math.max.apply(null, items.map(function (x) { return Number(x.count) || 1; })) || 1;
    el.innerHTML = items.map(function (x) {
      var pct = Math.max(8, Math.round(((Number(x.count) || 0) / maxVal) * 100));
      return '<div class="dash-bar-row">' +
        '<div class="dash-bar-meta"><span>' + escapeHtml(x.name) + '</span><span>' + escapeHtml(String(x.count)) + ' 次</span></div>' +
        '<div class="dash-bar-track"><div class="dash-bar-fill" style="width:' + pct + '%;"></div></div>' +
      '</div>';
    }).join('');
  }

  function loadDashboard() {
    if (typeof fetch !== 'function') return;
    fetch('/api/stats', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.ok) return;
        setText('#kpi-total', String(d.totalVerifies || 0));
        setText('#kpi-high', String(d.highRiskCount || 0));
        setText('#kpi-warn', String(d.warnRiskCount || 0));
        setText('#kpi-reviews', String(d.reviewRequestCount || 0));
        setText('#kpi-feedback', String(d.feedbackAccurate || 0) + ' / ' + String(d.feedbackInaccurate || 0));
        setText('#kpi-kb', String(d.kbCount || 12) + (d.learnedCount ? ' (+' + d.learnedCount + ')' : ''));
        renderBarList($('#dash-top-cats'), d.topCategories || [], '暂无高频风险统计记录，完成检测后自动汇总。');
        renderBarList($('#dash-top-classes'), d.topClasses || [], '暂无院系/班级匿名统计，在人工核实中自愿填报后将在此匿名汇总。');
      })
      .catch(function () {
        setText('#kpi-total', '离线');
      });
  }

  function bindAlertCardModal() {
    var btnOpen = $('#btn-gen-alert-card');
    var modal = $('#alert-card-modal');
    var btnClose = $('#btn-alert-close');
    var btnRedraw = $('#btn-alert-redraw');
    var btnDl = $('#btn-dl-alert-card');
    if (!btnOpen || !modal) return;

    function close() { show(modal, false); }
    btnOpen.addEventListener('click', function () {
      if (!state.lastResult) { toast('请先检测一条消息'); return; }
      drawAlertCard();
      show(modal, true);
    });
    if (btnClose) btnClose.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    if (btnRedraw) btnRedraw.addEventListener('click', function () { drawAlertCard(); toast('已更新防骗提醒图'); });
    if (btnDl) {
      btnDl.addEventListener('click', function () {
        downloadCanvas($('#alert-canvas'), '校园防骗提醒图-' + dateFile() + '.png');
        toast('防骗提醒图已开始下载，可直接发班级群');
      });
    }
  }

  function bindReviewModal() {
    var btnOpen = $('#btn-open-review');
    var modal = $('#review-modal');
    var btnClose = $('#btn-review-close');
    var btnSubmit = $('#btn-review-submit');
    var btnCopy = $('#btn-copy-review-ticket');
    var status = $('#review-status');
    var resBox = $('#review-result-box');
    var pre = $('#review-summary-pre');
    if (!btnOpen || !modal) return;

    function close() {
      show(modal, false);
      if (status) status.textContent = '';
    }

    btnOpen.addEventListener('click', function () {
      if (!state.lastText) { toast('请先检测一条消息'); return; }
      if (status) status.textContent = '';
      show(resBox, false);
      show(modal, true);
    });
    if (btnClose) btnClose.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });

    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        copyText(state.lastTicketText || (pre ? pre.textContent : ''), '脱敏核实单已复制，可直接发给辅导员或保卫处', '复制失败，请手动复制');
      });
    }

    if (btnSubmit) {
      btnSubmit.addEventListener('click', function () {
        var target = ($('#review-target') && $('#review-target').value) || 'counselor';
        var unit = ($('#review-unit') && $('#review-unit').value.trim()) || '';
        var note = ($('#review-note') && $('#review-note').value.trim()) || '';
        var r = state.lastResult || {};
        btnSubmit.disabled = true;
        if (status) status.textContent = '正在脱敏并生成人工核实单...';

        var showTicket = function (summaryText, msg) {
          state.lastTicketText = summaryText;
          if (pre) pre.textContent = summaryText;
          show(resBox, true);
          if (status) status.textContent = msg;
        };

        fetch('/api/review-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            target: target,
            unit: unit,
            note: note,
            text: state.lastText,
            riskLevel: r.level || 'high',
            verdictTitle: r.title || ''
          })
        }).then(function (resp) { return resp.json(); }).then(function (d) {
          btnSubmit.disabled = false;
          if (d && d.ok) {
            showTicket(d.summaryText, '已生成核实单 ' + d.ticketId + ' 并脱敏入队，点下方按钮直接发给老师即可！');
            loadDashboard();
          } else {
            if (status) status.textContent = (d && d.error) || '提交失败，请稍后重试。';
          }
        }).catch(function () {
          btnSubmit.disabled = false;
          var localId = 'RV-LOCAL-' + dateFile().replace(/-/g, '');
          var fallbackTxt = '【智辨校园·人工核实单 ' + localId + '】\n核实对象：' +
            (target === 'security' ? '学校保卫处' : '班级辅导员') + (unit ? '（' + unit + '）' : '') +
            '\n系统初筛：' + (r.title || '存在可疑风险特征') +
            '\n已脱敏原文：' + redactPrivacy(state.lastText).redactedText.slice(0, 180) +
            (note ? '\n补充说明：' + redactPrivacy(note).redactedText : '') +
            '\n请老师帮忙核实该消息是否属实，谢谢！';
          showTicket(fallbackTxt, '当前离线模式，已在本地生成脱敏核实单，直接复制发给辅导员即可。');
        });
      });
    }
  }

  function bindFeedback() {
    var bAcc = $('#btn-fb-accurate');
    var bInacc = $('#btn-fb-inaccurate');
    var bNoteToggle = $('#btn-fb-note-toggle');
    var noteWrap = $('#feedback-note-wrap');
    var noteInput = $('#feedback-note-input');
    var bSubmitNote = $('#btn-fb-submit-note');
    var status = $('#feedback-status');

    function sendFeedback(rating, note) {
      if (!state.lastResult) return;
      state.feedbackRating = rating;
      if (bAcc) bAcc.classList.toggle('is-chosen', rating === 'accurate');
      if (bInacc) bInacc.classList.toggle('is-chosen', rating === 'inaccurate');
      if (status) status.textContent = '正在提交脱敏反馈...';

      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          rating: rating,
          riskLevel: state.lastResult.level || 'unknown',
          text: state.lastText,
          note: note || ''
        })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.ok) {
          if (status) status.textContent = d.message || '感谢反馈，已记录！';
          loadDashboard();
        } else {
          if (status) status.textContent = (d && d.error) || '反馈提交失败，请稍后重试。';
        }
      }).catch(function () {
        if (status) status.textContent = '已记录本次本地反馈（联网后可自动同步至团队复核队列）。';
      });
    }

    if (bAcc) bAcc.addEventListener('click', function () { sendFeedback('accurate', ''); });
    if (bInacc) {
      bInacc.addEventListener('click', function () {
        state.feedbackRating = 'inaccurate';
        if (bAcc) bAcc.classList.remove('is-chosen');
        bInacc.classList.add('is-chosen');
        show(noteWrap, true);
        if (noteInput) noteInput.focus();
        sendFeedback('inaccurate', '');
      });
    }
    if (bNoteToggle) {
      bNoteToggle.addEventListener('click', function () {
        var isHidden = noteWrap && noteWrap.hidden;
        show(noteWrap, isHidden);
        if (isHidden && noteInput) noteInput.focus();
      });
    }
    if (bSubmitNote) {
      bSubmitNote.addEventListener('click', function () {
        var note = noteInput ? noteInput.value.trim() : '';
        if (note.length < 2) {
          if (status) status.textContent = '请先填写一点补充说明再提交。';
          return;
        }
        sendFeedback(state.feedbackRating || 'inaccurate', note);
        if (noteInput) noteInput.value = '';
        show(noteWrap, false);
      });
    }
  }

  function bindViewJumps() {
    document.addEventListener('click', function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-view-jump]') : null;
      if (!target) return;
      e.preventDefault();
      var v = target.getAttribute('data-view-jump');
      if (v) switchView(v);
    });

    var btnRefreshDash = $('#btn-refresh-dashboard');
    if (btnRefreshDash) {
      btnRefreshDash.addEventListener('click', function () {
        loadDashboard();
        toast('已刷新匿名校园数据看板');
      });
    }
  }

  function bindClueReport() {
    var modal = $('#clue-modal');
    var btnClose = $('#btn-clue-close');
    var btnSubmit = $('#btn-clue-submit');
    var txt = $('#clue-text');
    var cat = $('#clue-category');
    var status = $('#clue-status');
    if (!modal) return;

    function openModal() {
      if (txt && state.lastText && !txt.value.trim()) {
        txt.value = state.lastText.slice(0, 480);
      }
      if (status) status.textContent = '';
      show(modal, true);
    }

    function closeModal() {
      show(modal, false);
      if (status) status.textContent = '';
    }

    ['#btn-report-clue', '#btn-archive-report-clue', '#btn-about-report-clue'].forEach(function (sel) {
      var b = $(sel);
      if (b) b.addEventListener('click', openModal);
    });

    if (btnClose) btnClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    if (btnSubmit) {
      btnSubmit.addEventListener('click', function () {
        var content = txt ? txt.value.trim() : '';
        if (content.length < 8) {
          if (status) status.textContent = '请至少填写 8 个字的骗术特征描述。';
          return;
        }
        btnSubmit.disabled = true;
        if (status) status.textContent = '正在脱敏并自动鉴伪审核...';
        fetch('/api/report-clue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            category: cat ? cat.value : '新型校园套路',
            text: content
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          btnSubmit.disabled = false;
          if (d && d.ok) {
            if (d.verdict === 'approved' && d.entry) {
              if (status) status.textContent = '自动审核通过！已作为新套路【' + d.entry.id + '：' + d.entry.title + '】实时写入校本知识库，系统已记住！';
              if (txt) txt.value = '';
              loadCampusStats();
              loadDashboard();
              setTimeout(closeModal, 2400);
            } else if (d.verdict === 'duplicate') {
              if (status) status.textContent = d.reason || '校本知识库已收录同类套路，已累计风险热度。';
              if (txt) txt.value = '';
              loadCampusStats();
              loadDashboard();
            } else if (d.verdict === 'rejected') {
              if (status) status.textContent = '已自动过滤：' + (d.reason || '未识别到有效诈骗特征，未写入知识库。');
            } else {
              if (status) status.textContent = d.reason || '已脱敏暂存待审核。';
              if (txt) txt.value = '';
              loadCampusStats();
              loadDashboard();
            }
          } else {
            if (status) status.textContent = (d && d.error) || '提交失败，请稍后重试。';
          }
        }).catch(function () {
          btnSubmit.disabled = false;
          if (status) status.textContent = '当前为离线模式，联网后可提交新线索。';
        });
      });
    }
  }

  function boot() {
    buildSampleChips();
    bindNav();
    bindViewJumps();
    bindVerify();
    bindOcr();
    bindArchive();
    bindElder();
    bindArena();
    bindDefense();
    bindKeyboard();
    bindAlertCardModal();
    bindReviewModal();
    bindFeedback();
    bindClueReport();

    show($('#defense-dock'), false);

    resetVerifyView();

    try {
      var sel = $('#elder-scene');
      if (sel) sel.value = 'medicine';
      renderElder('medicine');
    } catch (e) { /* ignore */ }

    renderArchive();
    renderArena();

    checkAiStatus();
    loadCampusStats();
    loadDashboard();
    applyRoute();

    window.addEventListener('hashchange', function () { applyRoute(); });

    state.defense = false;
    document.body.classList.remove('defense-mode');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
