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

  var VIEWS = ['verify', 'archive', 'elder', 'arena'];

  var state = {
    view: 'verify',
    defense: false,
    aiOnline: false,
    pinRequired: false,
    verifying: false,
    lastResult: null,
    lastText: '',
    caseIdx: 0,
    elderLines: [],
    elderSceneTitle: '',
    arena: {
      idx: 0,
      score: 0,
      picks: [],
      locked: false,
      done: false
    }
  };

  var LEVEL_TAG = { high: '高风险', warn: '要留意', safe: '可信' };
  var LEVEL_CLASS = { high: 'is-high', warn: 'is-warn', safe: 'is-safe' };
  var LEVEL_BOX = { high: 'is-high', warn: 'is-warn', safe: 'is-safe' };

  function getPin() {
    var el = $('#access-pin-input');
    return el ? el.value : '';
  }

  /* =========================================================================
     2. 视图切换 & 路由
     ========================================================================= */

  var STEP_OF_VIEW = { verify: '1', archive: '2', elder: '3', arena: '4' };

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
      label: '假助学金链接',
      text: '【紧急通知】各位同学：2024 年国家助学金补录名额已下发，请在今晚 24 点前点击 http://csmz-zhuxue.xyz/bu 填写银行卡号与短信验证码完成领取，逾期视为放弃。学生资助管理中心。',
      analysis: {
        level: 'high',
        tag: '高风险 · 存在多处诈骗特征',
        title: '这是典型的"假助学金"钓鱼诈骗',
        summary: '学校发放助学金只会直接打到你入学时登记的银行卡里，绝不会发一个陌生网址让你自己"领取"，更不会索要银行卡号和短信验证码。点进去的页面是骗子仿造的，填完钱就没了。',
        points: [
          { level: 'high', tag: '假网址', quote: 'http://csmz-zhuxue.xyz/bu', explain: '学校的官方域名是 edu.cn 结尾的，这个 .xyz 是骗子花几十块买的临时域名，随时可以丢掉换下一个。' },
          { level: 'high', tag: '索要验证码', quote: '银行卡号与短信验证码', explain: '银行卡号 + 短信验证码 = 你账户的钥匙。任何人以任何理由要这两样，基本都是骗子。' },
          { level: 'warn', tag: '制造紧迫', quote: '今晚 24 点前', explain: '用倒计时逼你来不及思考、来不及问辅导员，这是骗子最常用的节奏。' },
          { level: 'warn', tag: '恐吓话术', quote: '逾期视为放弃', explain: '正规通知会通过学校官网、辅导员群反复通知，并留足办理时间，不会用"放弃"来吓你。' }
        ],
        next: '别点这个链接。截图发给辅导员核实，或者自己打开学校官网 www.csmzxy.edu.cn 在"通知公告"里查。已经点开或填过的同学，立刻拨打银行客服冻结卡片，并联系学校资助管理中心。',
        reply: '提醒一下：群里这条"助学金补领"是假的！网址是 .xyz 的野鸡域名，还会要你的银行卡号和验证码。学校发钱是直接打到登记过的卡里，不会发链接让你领。大家千万别点、别填，已填的联系辅导员和银行！'
      }
    },
    {
      label: '刷单日结 300',
      text: '招校园兼职！手机操作，动动手指日结 300 元，先垫付 199 元下单，完成后本金佣金一起返还，加微信 138xxxx8888 报名，名额有限先到先得。',
      analysis: {
        level: 'high',
        tag: '高风险 · 存在多处诈骗特征',
        title: '这是最经典的"刷单返利"诈骗',
        summary: '所有刷单都是诈骗，而且是违法的。第一单它会真的返你钱让你尝到甜头，第二单开始就是"操作失误需要补单"，越垫越多，最后连人带群一起消失。',
        points: [
          { level: 'high', tag: '垫付套路', quote: '先垫付 199 元下单', explain: '正规兼职从来不让你先掏钱。凡是"先垫付、后返还"的，返还的那一步永远不会到来。' },
          { level: 'high', tag: '高薪诱惑', quote: '日结 300 元', explain: '动动手指一天 300，比很多全职岗位还高。正常兼职不会给出这种报酬，这是饵。' },
          { level: 'warn', tag: '私下加微信', quote: '加微信 138xxxx8888', explain: '绕开正规平台私下加微信，出事之后平台没记录、警察也难追，是骗子刻意设计的。' },
          { level: 'warn', tag: '制造紧迫', quote: '名额有限先到先得', explain: '制造"抢"的感觉，让你来不及冷静思考就交钱。' }
        ],
        next: '直接删掉、拉黑。想挣生活费，走学校勤工助学中心、正规招聘平台。已经被骗了钱的，保存好聊天记录和转账凭证，立刻拨打 110 或到就近派出所报案，越早越有机会止付。',
        reply: '群里的"日结 300 刷单"是诈骗，别加！刷单本身就是违法的，第一步它会返你小钱让你信，后面就让你一笔笔垫付，最后人直接消失。想兼职去学校勤工助学中心登记，正规岗位从不收你一分钱。'
      }
    },
    {
      label: 'AI 换脸急借钱',
      text: '兄弟在吗？我手机银行出问题了，急着交住宿费，你先转我 3200 元到这个卡上，回头马上还你。我刚发了个视频给你，你看是不是我。',
      analysis: {
        level: 'high',
        tag: '高风险 · 存在多处诈骗特征',
        title: '很可能是 AI 换脸 / 合成语音冒充熟人',
        summary: '现在几秒钟的视频、几句话的语音就能被 AI 伪造。骗子盗了同学的账号，用"急、催、陌生卡号"三件套逼你立刻转账，你根本没时间去核实。',
        points: [
          { level: 'high', tag: '要求转账', quote: '你先转我 3200 元', explain: '熟人借钱本身不可怕，可怕的是"急事 + 陌生卡号 + 催你现在就转"的组合。' },
          { level: 'high', tag: '伪造视频', quote: '我刚发了个视频给你，你看是不是我', explain: '几秒钟的模糊视频恰恰是 AI 换脸最常见的样子——时间短、画质糊、不敢实时视频通话。' },
          { level: 'warn', tag: '催促话术', quote: '回头马上还你', explain: '"回头马上还"是让你放下戒心的口头承诺，真正急用钱的人会主动给你打电话。' }
        ],
        next: '立刻做三件事：① 直接拨打对方常用手机号或当面找他本人核实；② 让对方在视频里连续做大幅度动作（比如快速转头、用手遮脸再移开），AI 换脸会穿帮；③ 确认是本人后，也只转到他本人的常用账户，绝不转陌生卡号。',
        reply: '提醒一句：现在 AI 换脸、合成语音几秒钟就能做出来，光看视频、听语音都不算数！只要是借钱转账，一定先打电话或当面核实本人，而且只转给本人常用账户。陌生卡号一分都别转。'
      }
    },
    {
      label: '快递双倍赔付',
      text: '您好，您有一个快递在运输中丢失，我司将为您办理双倍赔付，请点击 https://kuaidi-pei.top/refund 填写姓名、身份证号和银行卡信息，客服电话 400-xxx-xxxx。',
      analysis: {
        level: 'high',
        tag: '高风险 · 存在多处诈骗特征',
        title: '这是"快递理赔"钓鱼链接',
        summary: '真正的赔付只会在购物 App 里走官方流程。凡是短信给你发链接、让你自己填身份证和银行卡的"理赔"，都是假的。',
        points: [
          { level: 'high', tag: '可疑域名', quote: 'https://kuaidi-pei.top/refund', explain: '顺丰、京东、菜鸟这些正规平台不会用 .top 这种廉价域名，更不会用短信链接收款。' },
          { level: 'high', tag: '索要敏感信息', quote: '填写姓名、身份证号和银行卡信息', explain: '退款只需要收款账号，绝不需要身份证号 + 银行卡号 + 验证码的全套信息。' },
          { level: 'warn', tag: '双倍诱惑', quote: '双倍赔付', explain: '快递赔付有固定标准，不会主动"双倍"。用多给钱来诱惑你，就是为了让你放松警惕。' }
        ],
        next: '别点链接，也别打短信里的"客服电话"。自己打开购物 App 查物流，或者用 App 里的官方客服核实。真正的理赔一定发生在平台内。',
        reply: '提醒：收到"快递丢失双倍赔付"的短信千万别点链接！那就是钓鱼页面，填了身份证和银行卡钱就没了。查快递就自己打开购物 App 看，客服只在 App 里联系。'
      }
    },
    {
      label: '短视频神药',
      text: '家人们看过来！三甲医院退休老专家推荐，三天根治高血压，不吃药不打针，纯中药无副作用，今天下单立减 500，货到付款，名额只剩最后 20 份！',
      analysis: {
        level: 'high',
        tag: '高风险 · 存在多处诈骗特征',
        title: '典型的"神药"夸大宣传，很可能是假药',
        summary: '高血压是慢性病，目前医学上没有"根治"这一说。短视频里的"白大褂专家"谁都能演，这类产品要么是普通保健品，要么干脆是假药。',
        points: [
          { level: 'high', tag: '虚假疗效', quote: '三天根治高血压', explain: '高血压、糖尿病这类慢性病，目前医学上无法根治，只能长期控制。凡是说"根治"的，都是骗人的。' },
          { level: 'high', tag: '夸大无副作用', quote: '纯中药无副作用', explain: '任何药物都可能有不良反应，"无副作用"这句话本身就是违规宣传。' },
          { level: 'high', tag: '身份存疑', quote: '三甲医院退休老专家推荐', explain: '短视频里的"专家"身份无法核实，很多是花钱请的演员，穿件白大褂就行。' },
          { level: 'warn', tag: '限时促销', quote: '今天下单立减 500', explain: '"限时降价 + 名额只剩"是标准的促销催促话术，目的就是让你来不及查证。' }
        ],
        next: '别买。把这条视频转给家里长辈，并告诉他们：买药只去医院和正规药店，吃不吃、吃什么，听医生的。已经买了的，保留订单和包装，拨打 12315 或 12331 投诉举报。',
        reply: '爸妈注意：短视频里说"三天根治高血压""纯中药无副作用"的，全是骗人的！高血压治不好只能控制，买药只去医院和正规药店，千万别在视频下面点链接下单。'
      }
    },
    {
      label: '正规网络文化节通知',
      text: '关于举办长沙民政职业技术学院第六届网络文化节的通知：请各二级学院于 11 月 20 日前将参赛作品提交至学校官网 https://www.csmzxy.edu.cn 通知公告栏指定邮箱，联系人：学工部 张老师，办公电话 0731-8888xxxx。',
      analysis: {
        level: 'safe',
        tag: '低风险 · 可以放心',
        title: '这条通知看起来是正规的',
        summary: '域名是学校官方的 edu.cn，时间安排合理，留了具体部门和联系人，可以放心。当然，最稳的还是自己去官网核对一遍原文。',
        points: [
          { level: 'safe', tag: '官方域名', quote: 'https://www.csmzxy.edu.cn', explain: 'edu.cn 是教育机构的专属域名，个人和公司注册不了，可信度最高。' },
          { level: 'safe', tag: '时间合理', quote: '11 月 20 日前', explain: '给了充足的准备时间，没有用"24 点前"这类倒计时逼你立刻操作。' },
          { level: 'safe', tag: '有据可查', quote: '联系人：学工部 张老师', explain: '写明了具体部门和联系人，可以打学校办公电话核实，而不是只留一个私人微信。' }
        ],
        next: '可以按通知要求准备作品。稳妥起见，自己打开 www.csmzxy.edu.cn 的"通知公告"栏目，核对一遍原文和投稿邮箱是否一致。',
        reply: '转需：学校第六届网络文化节的通知已经在官网发布了，网址 www.csmzxy.edu.cn，11 月 20 日前交作品，有问题的同学可以找学工部张老师。'
      }
    }
  ];

  /* =========================================================================
     4. 本地规则引擎
     ========================================================================= */

  var LOCAL_RULES = [
    {
      level: 'high', tag: '陌生网址',
      re: /(?:https?:\/\/)?[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:xyz|top|tk|cc|icu|buzz|cyou|work|club|vip|shop|link|online|site|live)(?:\/[^\s，。；、）)】\]]*)?/i,
      explain: '这类小后缀域名注册便宜、随时能换，正规学校、银行、电商基本不会用。'
    },
    {
      level: 'high', tag: '索要验证码',
      re: /(短信验证码|验证码|校验码|动态密码|动态口令)/,
      explain: '验证码就是账户钥匙，任何人以任何理由索要，都是骗子。'
    },
    {
      level: 'high', tag: '索要敏感信息',
      re: /(银行卡号|银行卡信息|身份证号|身份证正反面|支付密码|登录密码)/,
      explain: '正规机构绝不会在聊天或链接里索要完整卡号、身份证号和密码。'
    },
    {
      level: 'high', tag: '刷单返利',
      re: /(刷单|刷好评|垫付|刷信誉|做任务返利)/,
      explain: '刷单本身违法，"先垫付后返还"基本都是诈骗。'
    },
    {
      level: 'high', tag: '高息理财',
      re: /(保本保息|稳赚不赔|高额回报|高息|高收益|内部消息)/,
      explain: '承诺保本高息的理财，基本是非法集资或庞氏骗局。'
    },
    {
      level: 'high', tag: '冒充公检法',
      re: /(安全账户|公检法|涉嫌洗钱|资金审查|通缉令)/,
      explain: '公检法不会电话办案，更没有所谓"安全账户"。'
    },
    {
      level: 'high', tag: '夸大疗效',
      re: /(根治|神药|包治|无副作用|特效药|三天见效|药到病除)/,
      explain: '慢性病不可能"根治"，宣称无副作用的"神药"基本都是假药或普通保健品。'
    },
    {
      level: 'high', tag: '涉及转账',
      re: /(先转我|转我|转账|汇款|打款|借钱)/,
      explain: '只要让你先掏钱、先转账，无论理由多急，都要先电话或当面核实本人。'
    },
    {
      level: 'warn', tag: '诱导点击',
      re: /(点击链接|点此|戳我|戳这里|点击.{0,6}(?:领取|查看|进入|打开))/,
      explain: '把"点击"和"领取/赔付/解冻"绑在一起，是典型钓鱼手法。'
    },
    {
      level: 'warn', tag: '扫码套信息',
      re: /(扫码|扫一扫|扫二维码|关注领取|免费领)/,
      explain: '来路不明的二维码可能把你导到仿冒页面，或被用来套取个人信息。'
    },
    {
      level: 'warn', tag: '高薪诱惑',
      re: /(日结|日赚|日入|轻松月入|动动手指|躺赚|月入过万)/,
      explain: '报酬明显高过正常水平，往往是为了让你放松警惕。'
    },
    {
      level: 'warn', tag: '制造紧迫',
      re: /(24\s*点前|今天截止|名额有限|先到先得|逾期|最后\s*\d+\s*(?:份|个|名)|马上)/,
      explain: '用倒计时逼你来不及思考，是骗子的常用节奏。'
    },
    {
      level: 'safe', tag: '学校官方域名',
      re: /(?:[a-z0-9-]+\.)+edu\.cn/i,
      explain: 'edu.cn 是教育机构专属域名，可信度较高。'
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
      points.push({ level: rule.level, tag: rule.tag, quote: quote, explain: rule.explain });
    });

    var hasHigh = points.some(function (p) { return p.level === 'high'; });
    var hasWarn = points.some(function (p) { return p.level === 'warn'; });

    if (!points.length) {
      return {
        level: 'safe',
        tag: '低风险 · 暂未发现明显套路',
        title: '这条消息没有命中常见的诈骗话术',
        summary: '系统没有发现明显的诈骗特征，但这不等于百分百安全。凡是涉及钱、链接、个人信息的内容，都建议你再通过官方渠道核实一次。',
        points: [],
        next: '如果这条消息让你掏钱、给验证码或者点陌生链接，请先停下来，打个电话给辅导员、家人或官方客服确认。',
        reply: '提醒一下：涉及转账、验证码、陌生链接的消息，一定要先打电话核实本人或打官方客服确认，别急着操作。'
      };
    }

    var level = hasHigh ? 'high' : (hasWarn ? 'warn' : 'safe');

    var titles = {
      high: '这条消息里有明显的诈骗特征',
      warn: '这条消息有几处地方不太对劲',
      safe: '这条消息的风险等级较低'
    };
    var tags = {
      high: '高风险 · 存在多处诈骗特征',
      warn: '拿不准 · 先核实再操作',
      safe: '低风险 · 仍建议核实来源'
    };
    var summarys = {
      high: '系统在里面找到了' + points.length + '处典型的诈骗话术。骗子就是靠这些话一步步让你放松警惕，最后让你转账或泄露信息。',
      warn: '系统发现了' + points.length + '处可疑的地方，虽然不能一口咬定是诈骗，但建议你先核实清楚再操作。',
      safe: '系统只找到了' + points.length + '处提示，整体风险不高，仍建议通过官方渠道再确认。'
    };

    return {
      level: level,
      tag: tags[level],
      title: titles[level],
      summary: summarys[level],
      points: points,
      ragMatches: ragMatches,
      next: hasHigh
        ? '先别做任何操作。把这条消息截图发给辅导员或家人，通过官方渠道（学校官网、官方 App、官方客服电话）核实。已经转账或填过信息的，立刻拨打 110 或联系银行止付。'
        : '先去官方渠道核实一遍：学校的事问辅导员，快递的事打开购物 App 看，银行的事打银行卡背面的客服电话。核实清楚再操作。',
      reply: '提醒一下：这条消息里有几处不太对劲的地方（' +
        points.slice(0, 3).map(function (p) { return p.tag; }).join('、') +
        '），大家先别急着点链接、别转账、别给验证码，核实清楚再说。'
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

  function renderPoints(points) {
    var list = $('#point-list');
    if (!list) return;
    if (!points || !points.length) {
      list.innerHTML = '<p class="point-explain" style="color:var(--ink-muted);">没有发现明显的可疑话术。</p>';
      return;
    }
    list.innerHTML = points.map(function (p, i) {
      var cls = LEVEL_CLASS[p.level] || 'is-warn';
      return '<div class="point-item" data-idx="' + i + '" tabindex="0">' +
        '<span class="point-tag ' + cls + '">' + escapeHtml(p.tag || LEVEL_TAG[p.level] || '可疑') + '</span>' +
        '<p class="point-quote">' + escapeHtml(p.quote || '') + '</p>' +
        '<p class="point-explain">' + escapeHtml(p.explain || '') + '</p>' +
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
      ragSummary.textContent = '已命中校本知识库 ' + matches.length + ' 条依据（' + ids + '）';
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
        if (cid && typeof selectCase === 'function') {
          selectCase(cid);
        } else if (cid) {
          var targetBtn = $('.case-item[data-case="' + cid + '"]');
          if (targetBtn) targetBtn.click();
        }
      });
    });
    show(wrap, true);
  }

  function renderResult(res, text, source, privacyInfo) {
    if (!res) return;
    state.lastResult = res;
    state.lastText = String(text || '');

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
        annotated.innerHTML = html + '<p style="margin:12px 0 0;color:var(--ink-muted);font-size:.875rem;">↑ 原文没有命中的可疑词，但不代表一定安全。</p>';
      } else {
        annotated.innerHTML = html;
      }
    }

    var box = $('#verdict-box');
    if (box) box.className = 'verdict-box ' + (LEVEL_BOX[res.level] || 'is-warn');

    setText('#verdict-tag', res.tag || LEVEL_TAG[res.level] || '待核对');
    setText('#verdict-source', source || '分析就绪');
    setText('#verdict-title', res.title || '');
    setText('#verdict-summary', res.summary || '');
    setText('#next-step-text', res.next || '');
    setText('#reply-template', res.reply || '');

    renderPoints(res.points || []);
    renderRagMatches(res.ragMatches || localRetrieveKb(text, 2));
  }

  function resetVerifyView() {
    var out = $('#annotated-output');
    if (out) {
      out.innerHTML = '<span style="color:var(--ink-muted);">等你贴一条消息，我帮你把可疑的地方标出来。</span>';
    }
    show($('#privacy-banner'), false);
    show($('#rag-wrap'), false);
    var box = $('#verdict-box');
    if (box) box.className = 'verdict-box is-safe';
    setText('#verdict-tag', '待核对');
    setText('#verdict-source', '尚未分析');
    setText('#verdict-title', '还没有开始分析');
    setText('#verdict-summary', '把群里的通知、兼职广告或者陌生链接贴到左边，点"帮我查真假"，我会用大白话告诉你哪里不对劲。');
    var pl = $('#point-list');
    if (pl) pl.innerHTML = '<p class="point-explain" style="color:var(--ink-muted);">分析结果会显示在这里。</p>';
    setText('#next-step-text', '查完之后，这里会告诉你下一步该怎么做。');
    var rt = $('#reply-template');
    if (rt) rt.textContent = '查完之后，这里会生成一段可以直接发回群里的提醒。';
    state.lastResult = null;
    state.lastText = '';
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
        points.push({ level: level, tag: '可疑点', quote: p, explain: p });
        return;
      }
      var lv = String(p.level || p.risk || p.type_level || '').toLowerCase();
      var pl = level;
      if (/high|高|危险/.test(lv)) pl = 'high';
      else if (/safe|安全|低/.test(lv)) pl = 'safe';
      else if (/warn|中|注意/.test(lv)) pl = 'warn';
      points.push({
        level: pl,
        tag: String(p.tag || p.type || p.title || p.label || LEVEL_TAG[pl] || '可疑点'),
        quote: String(p.quote || p.text || p.keyword || p.match || p.fragment || ''),
        explain: String(p.explain || p.desc || p.description || p.reason || p.note || p.comment || '')
      });
    });

    var title = String(d.verdictTitle || d.title || d.headline || d.name || '');
    var summary = String(d.summary || d.desc || d.description || d.conclusion || '');
    if (!title && !points.length) return null;

    return {
      level: level,
      tag: String(d.tag || d.verdictTag || d.verdict || LEVEL_TAG[level] || ''),
      title: title || '分析结果',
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
        ? '本地规则 + 校本 RAG 双引擎'
        : '双引擎语义核验';
      finish(res, srcLabel);
    }).catch(function (err) {
      var msg = 'AI 服务暂时没响应，已用本地规则帮你分析';
      if (err && err.message === 'PIN') msg = '访问口令不正确，请检查后重试（已用本地规则分析）';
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
    SAMPLES.forEach(function (s, i) {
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
      setText(label, '本地快速识别模式');
    };

    var online = function (pinRequired) {
      state.aiOnline = true;
      if (badge) {
        badge.classList.remove('is-offline');
        badge.classList.add('is-online');
      }
      setText(label, '双引擎核验已就绪');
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
  CASES = pickRandom(CASES_POOL, 6);

  function refreshCasesBatch() {
    CASES = pickRandom(CASES_POOL, 6);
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
    return level === 'warn' ? { cls: 'is-warn', text: '要留意' } : { cls: 'is-high', text: '高风险' };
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
    var box = $('#case-list');
    if (!box) return;
    box.innerHTML = CASES.map(function (c, i) {
      var on = i === state.caseIdx;
      var flag = caseLevelFlag(c.level);
      return '<button type="button" class="case-item' + (on ? ' is-active' : '') + '" data-case="' + i + '"' +
        (on ? ' aria-current="true"' : '') + '>' +
        '<span class="case-no">' + c.id + '</span>' +
        '<span class="case-t">' + escapeHtml(c.title) + '</span>' +
        '<span class="case-meta"><span class="case-flag ' + flag.cls + '">' + flag.text + '</span>' +
        escapeHtml(c.channel) + '</span>' +
        '</button>';
    }).join('');
  }

  function renderCase(index, silent) {
    state.caseIdx = (isNaN(index) || index < 0 || index >= CASES.length) ? 0 : index;
    var c = CASES[state.caseIdx];
    var detail = $('#case-detail');
    var flag = caseLevelFlag(c.level);

    if (detail) {
      detail.innerHTML =
        '<div class="case-head">' +
          '<span class="case-head-no">' + c.id + '</span>' +
          '<h3>' + escapeHtml(c.title) + '</h3>' +
        '</div>' +
        '<h2 class="wb-sec-title" style="margin-top:14px;">骗子原话</h2>' +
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
        '<div class="wb-actions-row" style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">' +
          '<button type="button" class="wb-btn wb-btn-primary" id="btn-case-verify">去核验台查</button>' +
          '<button type="button" class="wb-btn wb-btn-secondary" id="btn-case-reply">复制提醒</button>' +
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

    /* 底部落款 */
    var footTop = H - 186;
    ctx.strokeStyle = 'rgba(185,28,28,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, footTop);
    ctx.lineTo(W - 60, footTop);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    var fromEl = $('#elder-from');
    var fromText = ((fromEl && fromEl.value) || '').trim() || '长沙民政学子 · 提醒家人平安防骗';
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 26px ' + FONT;
    var fromLines = wrapText(ctx, fromText, W - 160).slice(0, 2);
    var fy = footTop + 26;
    fromLines.forEach(function (ln) {
      ctx.fillText(ln, W / 2, fy);
      fy += 36;
    });

    ctx.fillStyle = '#92400e';
    ctx.font = '18px ' + FONT;
    ctx.fillText('遇到转账、索要验证码的电话，先挂断，再打 110 或问家里人', W / 2, fy + 14);

    ctx.fillStyle = 'rgba(146,64,14,0.72)';
    ctx.font = '16px ' + FONT;
    ctx.fillText('长沙民政职业技术学院 · 智辨校园', W / 2, fy + 50);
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
    var sidebar = $('.wb-sidebar');
    if (sidebar) {
      sidebar.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.wb-nav-item[data-view]') : null;
        if (!btn) return;
        e.preventDefault();
        switchView(btn.getAttribute('data-view'));
      });
    }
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

  function ocrRun(file) {
    if (!file || ocrState.busy) return;
    if (!/^image\//.test(file.type || '')) {
      toast('这个不是图片，选一张截图试试');
      return;
    }
    if (file.size > OCR_MAX_BYTES) {
      toast('图片太大了，压到 8MB 以内再试');
      return;
    }

    var drop = $('#ocr-drop');
    ocrState.busy = true;
    if (drop) drop.classList.add('is-busy');
    ocrSetStatus('正在准备识别引擎，第一次要加载约 9MB，之后会缓存…');

    ocrGetWorker()
      .then(function (w) {
        ocrSetStatus('正在认字…');
        return w.recognize(file);
      })
      .then(function (res) {
        var data = (res && res.data) || {};
        var text = String(data.text || '').replace(/[ \t]+\n/g, '\n').trim();
        var conf = typeof data.confidence === 'number' ? Math.round(data.confidence) : null;

        if (!text || text.length < 4) {
          ocrSetStatus('这张图没认出字来。换个清楚点的截图，或者直接把文字粘进来。');
          toast('没认出文字，建议手动粘贴');
          return;
        }

        var clipped = text.length > OCR_MAX_CHARS ? text.slice(0, OCR_MAX_CHARS) : text;
        var input = $('#verify-input');
        if (input) input.value = clipped;
        $$('#sample-chips .sample-chip').forEach(function (c) { c.classList.remove('is-active'); });

        ocrSetStatus('认出来了' + (conf != null ? '（识别置信度 ' + conf + '%）' : '') +
          '，已填进上面的输入框' + (text.length > OCR_MAX_CHARS ? '；超出 800 字的部分已截掉' : '') + '。');

        toast('截图已转成文字，正在帮你查');
        runVerify();
      })
      .catch(function (err) {
        ocrSetStatus('识别不可用：' + ((err && err.message) || '未知错误') + '。把文字直接粘进输入框也能查。');
        toast('截图识别失败了，改用手动粘贴');
      })
      .then(function () {
        ocrState.busy = false;
        var d = $('#ocr-drop');
        if (d) d.classList.remove('is-busy');
      });
  }

  function bindOcr() {
    /* 免责声明条：四个视图各一份（黏在视图内部的头部，不做 main 的顶层子元素） */
    var noticeSource = $('#view-verify .wb-notice');
    if (noticeSource) {
      VIEWS.forEach(function (v) {
        if (v === 'verify') return;
        var sec = document.getElementById('view-' + v);
        if (!sec || sec.querySelector('.wb-notice')) return;
        var clone = noticeSource.cloneNode(true);
        clone.removeAttribute('id');
        sec.insertBefore(clone, sec.firstChild);
      });
    }

    var drop = $('#ocr-drop');
    var fileInput = $('#ocr-file');
    if (!drop || !fileInput) return;

    if (!ocrSimdOk()) {
      drop.hidden = true;
      return;
    }
    /* file:// 下 worker / wasm 会被浏览器拦住，直接隐藏入口，不留会报错的按钮 */
    if (location.protocol === 'file:') {
      drop.hidden = true;
      return;
    }
    drop.hidden = false;

    var pick = $('#btn-ocr-pick');
    if (pick) {
      pick.addEventListener('click', function (e) {
        e.stopPropagation();
        fileInput.click();
      });
    }

    drop.addEventListener('click', function () { fileInput.click(); });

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
      if (f) ocrRun(f);
    });

    /* 直接 Ctrl+V 粘截图 */
    document.addEventListener('paste', function (e) {
      if (state.view !== 'verify') return;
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

    var runBtn = $('#btn-run-verify');
    if (runBtn) runBtn.addEventListener('click', runVerify);

    var clearBtn = $('#btn-clear-input');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        var input = $('#verify-input');
        if (input) input.value = '';
        $$('#sample-chips .sample-chip').forEach(function (c) { c.classList.remove('is-active'); });
        resetVerifyView();
        if (input) input.focus();
        toast('已清空，可以重新粘贴一条消息');
      });
    }

    var input = $('#verify-input');
    if (input) {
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

    var copyReply = $('#btn-copy-reply');
    if (copyReply) {
      copyReply.addEventListener('click', function () {
        var el = $('#reply-template');
        copyText(el ? el.textContent : '', '群提醒已复制，可直接粘贴到群里', '复制失败，请手动选中文字复制');
      });
    }

    var toElder = $('#btn-to-elder');
    if (toElder) {
      toElder.addEventListener('click', function () {
        var sel = $('#elder-scene');
        if (sel) sel.value = 'sync';
        renderElder('sync');
        switchView('elder');
        toast('已为你生成长辈大字防骗卡');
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
    var list = $('#case-list');
    if (list) {
      list.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.case-item[data-case]') : null;
        if (!btn) return;
        renderCase(parseInt(btn.getAttribute('data-case'), 10), false);
      });
    }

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
        toast('已换一批案例（共 ' + CASES_POOL.length + ' 份随机抽取）');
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

  function bindClueReport() {
    var btnOpen = $('#btn-report-clue');
    var modal = $('#clue-modal');
    var btnClose = $('#btn-clue-close');
    var btnSubmit = $('#btn-clue-submit');
    var txt = $('#clue-text');
    var cat = $('#clue-category');
    var status = $('#clue-status');
    if (!btnOpen || !modal) return;

    function closeModal() {
      show(modal, false);
      if (status) status.textContent = '';
    }

    btnOpen.addEventListener('click', function () {
      if (txt && state.lastText && !txt.value.trim()) {
        txt.value = state.lastText.slice(0, 480);
      }
      if (status) status.textContent = '';
      show(modal, true);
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
              setTimeout(closeModal, 2400);
            } else if (d.verdict === 'duplicate') {
              if (status) status.textContent = d.reason || '校本知识库已收录同类套路，已累计风险热度。';
              if (txt) txt.value = '';
              loadCampusStats();
            } else if (d.verdict === 'rejected') {
              if (status) status.textContent = '已自动过滤：' + (d.reason || '未识别到有效诈骗特征，未写入知识库。');
            } else {
              if (status) status.textContent = d.reason || '已脱敏暂存待审核。';
              if (txt) txt.value = '';
              loadCampusStats();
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
    bindVerify();
    bindOcr();
    bindArchive();
    bindElder();
    bindArena();
    bindDefense();
    bindKeyboard();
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
