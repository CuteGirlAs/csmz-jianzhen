/* Auto-generated local anti-fraud bank: 14 extra cases (+6 built-in = 20) & 45 extra quiz questions (+5 built-in = 50) */
window.ZHIBIAN_EXTRA_CASES = [
  {
    "id": "A-07",
    "title": "百万保障到期扣费",
    "sceneTags": ["其他高发"],
    "channel": "微信/电话",
    "who": "大学生、家长",
    "level": "high",
    "segs": [
      {
        "t": "接到电话说你的"
      },
      {
        "t": "百万保障",
        "beat": 0
      },
      {
        "t": "到期了，不关每月扣钱，让你开"
      },
      {
        "t": "屏幕共享",
        "beat": 1
      },
      {
        "t": "帮着关。"
      }
    ],
    "beats": [
      {
        "tag": "到期扣费",
        "level": "high",
        "quote": "您开通的百万保障今晚到期，不取消每月扣两千",
        "why": "正规保障到期不会打电话让你操作关闭"
      },
      {
        "tag": "屏幕共享",
        "level": "high",
        "quote": "打开屏幕共享我教您一步步关",
        "why": "共享屏幕等于把验证码和密码给对方看"
      }
    ],
    "rule": "说保障到期要扣费的，先挂断再自己查"
  },
  {
    "id": "A-08",
    "title": "冒充老师收材料费",
    "sceneTags": ["冒充老师", "宿舍群通知"],
    "channel": "班级群/私聊",
    "who": "学生、家长",
    "level": "high",
    "segs": [
      {
        "t": "群里突然冒出"
      },
      {
        "t": "辅导员",
        "beat": 0
      },
      {
        "t": "头像，催交"
      },
      {
        "t": "材料费",
        "beat": 1
      },
      {
        "t": "，还发收款码。"
      }
    ],
    "beats": [
      {
        "tag": "假头像",
        "level": "high",
        "quote": "我是新来的辅导员，费用统一交我这里",
        "why": "头像昵称能随便改，先打电话核实本人"
      },
      {
        "tag": "收款码",
        "level": "warn",
        "quote": "扫码备注姓名学号，今天截止",
        "why": "学校收费一般走官方渠道，不扫私码"
      }
    ],
    "rule": "群里催交费，先电话找本人核实"
  },
  {
    "id": "A-09",
    "title": "注销校园贷影响征信",
    "sceneTags": ["其他高发"],
    "channel": "电话/短信",
    "who": "大学生、毕业生",
    "level": "high",
    "segs": [
      {
        "t": "说你上学时开过"
      },
      {
        "t": "校园贷",
        "beat": 0
      },
      {
        "t": "，不注销就"
      },
      {
        "t": "影响征信",
        "beat": 1
      },
      {
        "t": "，让你去借钱清额度。"
      }
    ],
    "beats": [
      {
        "tag": "影响征信",
        "level": "high",
        "quote": "不注销校园贷账户，征信会留污点",
        "why": "征信不会因为没注销账户就变差"
      },
      {
        "tag": "清额度",
        "level": "high",
        "quote": "把额度借出来转给我们就能清零",
        "why": "让你贷款转账的，全是骗局"
      }
    ],
    "rule": "提注销校园贷和征信的，一律不信"
  },
  {
    "id": "A-10",
    "title": "假公检法安全账户",
    "sceneTags": ["其他高发"],
    "channel": "电话/视频",
    "who": "学生、家长",
    "level": "high",
    "segs": [
      {
        "t": "自称"
      },
      {
        "t": "警察",
        "beat": 0
      },
      {
        "t": "，说你涉嫌洗钱，要转到"
      },
      {
        "t": "安全账户",
        "beat": 1
      },
      {
        "t": "自证清白。"
      }
    ],
    "beats": [
      {
        "tag": "假警察",
        "level": "high",
        "quote": "我是公安局的，你涉嫌一起洗钱案",
        "why": "真警察不会电话办案，更不会要你转账"
      },
      {
        "tag": "安全账户",
        "level": "high",
        "quote": "把钱转到安全账户核查后原路退回",
        "why": "根本没有安全账户这回事"
      }
    ],
    "rule": "电话办案要转账的，都是假的"
  },
  {
    "id": "A-11",
    "title": "低价皮肤骗押金",
    "sceneTags": ["二手交易"],
    "channel": "游戏群/私聊",
    "who": "学生玩家",
    "level": "warn",
    "segs": [
      {
        "t": "群里有人出"
      },
      {
        "t": "低价皮肤",
        "beat": 0
      },
      {
        "t": "，让你先交"
      },
      {
        "t": "押金",
        "beat": 1
      },
      {
        "t": "再发货。"
      }
    ],
    "beats": [
      {
        "tag": "低价诱惑",
        "level": "warn",
        "quote": "这个皮肤市场价一半，先到先得",
        "why": "远低于市价的交易多半是钓鱼"
      },
      {
        "tag": "先交押金",
        "level": "high",
        "quote": "交两百押金，交易完退你",
        "why": "押金一交，对方就消失"
      }
    ],
    "rule": "游戏交易先交押金的，直接拉黑"
  },
  {
    "id": "A-12",
    "title": "代抢票私下转账",
    "sceneTags": ["二手交易"],
    "channel": "社交平台",
    "who": "学生、追星族",
    "level": "warn",
    "segs": [
      {
        "t": "找人"
      },
      {
        "t": "代抢票",
        "beat": 0
      },
      {
        "t": "，对方让加微信"
      },
      {
        "t": "私下转账",
        "beat": 1
      },
      {
        "t": "付定金。"
      }
    ],
    "beats": [
      {
        "tag": "代抢票",
        "level": "warn",
        "quote": "我有内部渠道，保证抢到",
        "why": "所谓内部渠道多是话术"
      },
      {
        "tag": "私下转账",
        "level": "high",
        "quote": "加微信私聊，先付定金",
        "why": "脱离平台私下转账，钱难追回"
      }
    ],
    "rule": "抢票别私下转账，走正规平台"
  },
  {
    "id": "A-13",
    "title": "二手闲置扫码解冻",
    "sceneTags": ["二手交易"],
    "channel": "二手平台/私聊",
    "who": "学生、卖家",
    "level": "warn",
    "segs": [
      {
        "t": "卖闲置，买家说"
      },
      {
        "t": "付款被冻结",
        "beat": 0
      },
      {
        "t": "，发来"
      },
      {
        "t": "二维码",
        "beat": 1
      },
      {
        "t": "让你扫码解冻。"
      }
    ],
    "beats": [
      {
        "tag": "假装冻结",
        "level": "warn",
        "quote": "我付款了但被平台冻结，你扫这个码解冻",
        "why": "平台不会让卖家扫码解冻"
      },
      {
        "tag": "扫码解冻",
        "level": "high",
        "quote": "扫码输一下验证码就能解冻",
        "why": "扫码输验证码，钱就被划走"
      }
    ],
    "rule": "买家让你扫码解冻的，都是骗"
  },
  {
    "id": "A-14",
    "title": "免费鸡蛋拉刷单群",
    "sceneTags": ["刷单兼职"],
    "channel": "街头/微信群",
    "who": "家长、老人",
    "level": "warn",
    "segs": [
      {
        "t": "扫码"
      },
      {
        "t": "免费领鸡蛋",
        "beat": 0
      },
      {
        "t": "，被拉进"
      },
      {
        "t": "刷单群",
        "beat": 1
      },
      {
        "t": "做任务返利。"
      }
    ],
    "beats": [
      {
        "tag": "免费领",
        "level": "warn",
        "quote": "扫码登记就送鸡蛋，不花钱",
        "why": "免费小礼品是拉人进群的手段"
      },
      {
        "tag": "刷单群",
        "level": "high",
        "quote": "进群做任务，垫付返佣金",
        "why": "刷单本身违法，垫付的钱要不回"
      }
    ],
    "rule": "免费领东西拉你进群的，别去"
  },
  {
    "id": "A-15",
    "title": "假教务处改成绩",
    "sceneTags": ["冒充老师"],
    "channel": "电话/私聊",
    "who": "大学生",
    "level": "high",
    "segs": [
      {
        "t": "有人自称"
      },
      {
        "t": "教务处",
        "beat": 0
      },
      {
        "t": "，说交钱能"
      },
      {
        "t": "改成绩",
        "beat": 1
      },
      {
        "t": "、办重修。"
      }
    ],
    "beats": [
      {
        "tag": "假教务处",
        "level": "high",
        "quote": "我是教务处的，交钱能帮你改成绩",
        "why": "成绩不能买卖，教务处不会私下收费"
      },
      {
        "tag": "交钱改分",
        "level": "high",
        "quote": "先交八百，重修包过",
        "why": "交钱改分的都是骗局，还可能被处分"
      }
    ],
    "rule": "说交钱能改成绩的，直接举报"
  },
  {
    "id": "A-16",
    "title": "网贷先交保证金",
    "sceneTags": ["其他高发"],
    "channel": "短信/APP",
    "who": "学生、急需用钱者",
    "level": "high",
    "segs": [
      {
        "t": "下载贷款APP，放款前要交"
      },
      {
        "t": "保证金",
        "beat": 0
      },
      {
        "t": "和"
      },
      {
        "t": "解冻费",
        "beat": 1
      },
      {
        "t": "。"
      }
    ],
    "beats": [
      {
        "tag": "先交钱",
        "level": "high",
        "quote": "交五百保证金，马上放款",
        "why": "正规贷款放款前不收任何费用"
      },
      {
        "tag": "解冻费",
        "level": "high",
        "quote": "卡号填错资金冻结，交解冻费",
        "why": "解冻费是连环骗，越交越多"
      }
    ],
    "rule": "贷款先收费的，一律是骗局"
  },
  {
    "id": "A-17",
    "title": "医保卡停用钓鱼短信",
    "sceneTags": ["其他高发"],
    "channel": "短信",
    "who": "家长、老人",
    "level": "warn",
    "segs": [
      {
        "t": "收到短信说"
      },
      {
        "t": "医保卡停用",
        "beat": 0
      },
      {
        "t": "，点链接"
      },
      {
        "t": "填信息",
        "beat": 1
      },
      {
        "t": "恢复。"
      }
    ],
    "beats": [
      {
        "tag": "停用恐吓",
        "level": "warn",
        "quote": "您的医保卡已停用，请点击链接恢复",
        "why": "官方不会用短信链接让你填信息"
      },
      {
        "tag": "钓鱼链接",
        "level": "high",
        "quote": "点链接输身份证和银行卡",
        "why": "填了信息，卡里的钱就危险"
      }
    ],
    "rule": "短信链接说卡停用的，别点"
  },
  {
    "id": "A-18",
    "title": "交友诱导装木马APP",
    "sceneTags": ["其他高发"],
    "channel": "交友软件",
    "who": "学生、单身青年",
    "level": "high",
    "segs": [
      {
        "t": "陌生网友聊得热，让你"
      },
      {
        "t": "下载APP",
        "beat": 0
      },
      {
        "t": "，然后拿"
      },
      {
        "t": "私密照敲诈",
        "beat": 1
      },
      {
        "t": "。"
      }
    ],
    "beats": [
      {
        "tag": "陌生交友",
        "level": "warn",
        "quote": "加个好友，下载这个软件聊更方便",
        "why": "陌生人推的软件别装，可能是木马"
      },
      {
        "tag": "敲诈",
        "level": "high",
        "quote": "不转钱就把照片发给你同学",
        "why": "被敲诈别转账，立刻报警留证据"
      }
    ],
    "rule": "陌生人让你装APP的，别装"
  },
  {
    "id": "A-19",
    "title": "试课引流变分期贷",
    "sceneTags": ["刷单兼职"],
    "channel": "短视频/招聘",
    "who": "大学生、兼职者",
    "level": "warn",
    "segs": [
      {
        "t": "高薪"
      },
      {
        "t": "配音剪辑",
        "beat": 0
      },
      {
        "t": "，免费试课，最后让你办"
      },
      {
        "t": "分期贷",
        "beat": 1
      },
      {
        "t": "交学费。"
      }
    ],
    "beats": [
      {
        "tag": "高薪兼职",
        "level": "warn",
        "quote": "零基础配音，月入过万",
        "why": "高薪零门槛的多是引流套路"
      },
      {
        "tag": "分期贷",
        "level": "high",
        "quote": "学费可以分期，先上课后还款",
        "why": "课没上成，贷款却要你还"
      }
    ],
    "rule": "试课变办贷款的，赶紧退出"
  },
  {
    "id": "A-20",
    "title": "客服关续费骗共享",
    "sceneTags": ["快递理赔", "其他高发"],
    "channel": "电话",
    "who": "网购人群",
    "level": "high",
    "segs": [
      {
        "t": "假客服说帮你"
      },
      {
        "t": "关闭自动续费",
        "beat": 0
      },
      {
        "t": "，让你开"
      },
      {
        "t": "屏幕共享",
        "beat": 1
      },
      {
        "t": "操作。"
      }
    ],
    "beats": [
      {
        "tag": "假客服",
        "level": "high",
        "quote": "您开通了会员自动续费，我帮您关",
        "why": "平台客服不会主动打电话帮你关"
      },
      {
        "tag": "屏幕共享",
        "level": "high",
        "quote": "开屏幕共享，我教您操作",
        "why": "共享后验证码全被看到，钱就没了"
      }
    ],
    "rule": "客服要你开屏幕共享的，立刻挂"
  }
];
window.ZHIBIAN_EXTRA_ARENA = [
  {
    "scene": "助学金到账",
    "prompt": "收到助学金领取链接怎么办？",
    "options": [
      {
        "text": "先向辅导员或资助中心核实，不点陌生链接",
        "safe": true
      },
      {
        "text": "点开链接填银行卡和验证码领钱",
        "safe": false
      }
    ],
    "explain": "助学金不会用陌生链接索要验证码，官方渠道核实最稳。"
  },
  {
    "scene": "刷单返利",
    "prompt": "兼职刷单要先垫付，做吗？",
    "options": [
      {
        "text": "先垫小钱试试，返了就继续",
        "safe": false
      },
      {
        "text": "刷单垫付本身违法且多为骗局，直接拒绝",
        "safe": true
      }
    ],
    "explain": "刷单违法，垫付即被骗，小额返利只是诱饵。"
  },
  {
    "scene": "AI换脸借钱",
    "prompt": "视频里同学急借钱，怎么处理？",
    "options": [
      {
        "text": "视频像本人，马上转账救急",
        "safe": false
      },
      {
        "text": "挂断后电话或当面核实再决定",
        "safe": true
      }
    ],
    "explain": "AI换脸可伪造视频，务必用另一渠道核实身份。"
  },
  {
    "scene": "百万保障扣费",
    "prompt": "称你开通百万保障将扣费，咋办？",
    "options": [
      {
        "text": "按对方指引关闭并共享屏幕",
        "safe": false
      },
      {
        "text": "不理会，去官方App自行查询",
        "safe": true
      }
    ],
    "explain": "扣费恐吓是套路，共享屏幕等于交出账户。"
  },
  {
    "scene": "冒充辅导员",
    "prompt": "“辅导员”私聊收资料费，交吗？",
    "options": [
      {
        "text": "先电话或当面找辅导员本人确认",
        "safe": true
      },
      {
        "text": "老师催得急，先扫码付了再说",
        "safe": false
      }
    ],
    "explain": "冒充老师收费常见，任何收费先当面核实。"
  },
  {
    "scene": "注销校园贷",
    "prompt": "称要注销校园贷否则影响征信？",
    "options": [
      {
        "text": "按客服指引贷款转账清额度",
        "safe": false
      },
      {
        "text": "征信不会因未注销变坏，拒绝并举报",
        "safe": true
      }
    ],
    "explain": "注销校园贷是骗局，让你贷款转账必是诈骗。"
  },
  {
    "scene": "冒充公检法",
    "prompt": "“警察”视频说你涉案要转账，信吗？",
    "options": [
      {
        "text": "配合“办案”，把钱转到安全账户",
        "safe": false
      },
      {
        "text": "公检法不会电话要钱，挂断拨学校保卫部0731-88272110",
        "safe": true
      }
    ],
    "explain": "安全账户不存在，涉钱即骗，及时告知辅导员或拨打学校保卫部电话0731-88272110核实。"
  },
  {
    "scene": "游戏皮肤交易",
    "prompt": "低价卖稀有皮肤要私下转账？",
    "options": [
      {
        "text": "走官方交易平台，拒绝私下转账",
        "safe": true
      },
      {
        "text": "价格便宜，先私下付钱锁单",
        "safe": false
      }
    ],
    "explain": "私下交易无保障，皮肤骗局多，走官方平台。"
  },
  {
    "scene": "演唱会代抢",
    "prompt": "代抢门票要先付全款加押金？",
    "options": [
      {
        "text": "先付全款和押金锁定名额",
        "safe": false
      },
      {
        "text": "只走正规票务平台，不预付给个人",
        "safe": true
      }
    ],
    "explain": "代抢多为骗局，收钱拉黑，认准官方票务。"
  },
  {
    "scene": "二手交易解冻",
    "prompt": "买家说资金被冻要你交保证金？",
    "options": [
      {
        "text": "按对方说的交保证金解冻",
        "safe": false
      },
      {
        "text": "平台不会要保证金，拒绝并举报",
        "safe": true
      }
    ],
    "explain": "解冻保证金是假，正规平台不会私下收费。"
  },
  {
    "scene": "快递理赔",
    "prompt": "客服称快递丢失要理赔，咋办？",
    "options": [
      {
        "text": "加好友按指引填卡号领赔",
        "safe": false
      },
      {
        "text": "在官方App内核实订单再处理",
        "safe": true
      }
    ],
    "explain": "理赔不会要卡号验证码，官方渠道核实。"
  },
  {
    "scene": "教务处改分",
    "prompt": "有人称能花钱改成绩，信吗？",
    "options": [
      {
        "text": "花钱找“内部人”改分保过",
        "safe": false
      },
      {
        "text": "改分是骗局且违纪，坚决拒绝",
        "safe": true
      }
    ],
    "explain": "成绩无法花钱改，此类均为诈骗，还可能违纪。"
  },
  {
    "scene": "助学金通知",
    "prompt": "群里发助学金补录要交手续费？",
    "options": [
      {
        "text": "交手续费就能补录名额",
        "safe": false
      },
      {
        "text": "助学金不收费，向资助中心核实",
        "safe": true
      }
    ],
    "explain": "发放助学金从不收费，收费即骗。"
  },
  {
    "scene": "刷单兼职",
    "prompt": "日结刷单广告拉你进群，去吗？",
    "options": [
      {
        "text": "先进群看看，做几单再说",
        "safe": false
      },
      {
        "text": "刷单是诈骗高发区，直接退群",
        "safe": true
      }
    ],
    "explain": "刷单群先给小利后骗大钱，远离为妙。"
  },
  {
    "scene": "AI语音借钱",
    "prompt": "语音像室友借钱，转不转？",
    "options": [
      {
        "text": "声音是本人，立即转账",
        "safe": false
      },
      {
        "text": "回拨电话核实本人后再转",
        "safe": true
      }
    ],
    "explain": "AI可克隆声音，转账前务必电话核实。"
  },
  {
    "scene": "烟云保扣费",
    "prompt": "称烟云保自动续费要取消？",
    "options": [
      {
        "text": "按对方指导操作取消续费",
        "safe": false
      },
      {
        "text": "不点链接，官方渠道自查订单",
        "safe": true
      }
    ],
    "explain": "续费恐吓是骗局，别按陌生人指引操作。"
  },
  {
    "scene": "冒充班主任",
    "prompt": "“班主任”群收款买资料，付吗？",
    "options": [
      {
        "text": "群里都付了，跟着扫码付款",
        "safe": false
      },
      {
        "text": "私信老师本人确认后再付",
        "safe": true
      }
    ],
    "explain": "群内收款易被冒充，务必单独核实老师。"
  },
  {
    "scene": "注销网贷账户",
    "prompt": "称不注销网贷账户会留污点？",
    "options": [
      {
        "text": "按指引借款转出以清空账户",
        "safe": false
      },
      {
        "text": "不转账，官方客服核实并报警",
        "safe": true
      }
    ],
    "explain": "清空账户要你借款转账，必是诈骗。"
  },
  {
    "scene": "游戏账号交易",
    "prompt": "卖号要求先交解冻费？",
    "options": [
      {
        "text": "交解冻费才能拿到卖号钱",
        "safe": false
      },
      {
        "text": "正规平台不收费，拒绝并举报",
        "safe": true
      }
    ],
    "explain": "解冻费是连环骗，正规交易不额外收费。"
  },
  {
    "scene": "演唱会票务",
    "prompt": "“内部票”要私下转账定金？",
    "options": [
      {
        "text": "转定金锁定内部票",
        "safe": false
      },
      {
        "text": "只认官方渠道，不付个人定金",
        "safe": true
      }
    ],
    "explain": "内部票多为骗局，私下定金有去无回。"
  },
  {
    "scene": "二手平台交易",
    "prompt": "买家发链接让你点开确认订单？",
    "options": [
      {
        "text": "点开链接按提示操作确认",
        "safe": false
      },
      {
        "text": "不点站外链接，站内完成交易",
        "safe": true
      }
    ],
    "explain": "站外链接多为钓鱼，交易只在平台内进行。"
  },
  {
    "scene": "快递赔付",
    "prompt": "理赔要你下载屏幕共享软件？",
    "options": [
      {
        "text": "下载并按指引共享屏幕操作",
        "safe": false
      },
      {
        "text": "拒绝共享屏幕，官方渠道理赔",
        "safe": true
      }
    ],
    "explain": "共享屏幕会泄露验证码，理赔无需此操作。"
  },
  {
    "scene": "改分保过",
    "prompt": "“黑客”称能改教务系统分数？",
    "options": [
      {
        "text": "先付定金让其改分",
        "safe": false
      },
      {
        "text": "改分不可能，拒绝并举报",
        "safe": true
      }
    ],
    "explain": "教务系统无法被改分，付费改分纯属诈骗。"
  },
  {
    "scene": "医保停用短信",
    "prompt": "收到医保停用短信咋办？",
    "options": [
      {
        "text": "点链接填卡号验证",
        "safe": false
      },
      {
        "text": "打官方电话核实",
        "safe": true
      }
    ],
    "explain": "医保不会短信索要卡号，链接多为钓鱼，官方渠道核实最稳。"
  },
  {
    "scene": "免费领鸡蛋拉群",
    "prompt": "扫码进群领鸡蛋？",
    "options": [
      {
        "text": "不扫不群直接走",
        "safe": true
      },
      {
        "text": "扫码入群领礼品",
        "safe": false
      }
    ],
    "explain": "免费礼品是引流套路，入群后常被诱导投资刷单。"
  },
  {
    "scene": "高薪配音培训贷",
    "prompt": "零基础配音月入过万？",
    "options": [
      {
        "text": "先交培训费分期",
        "safe": false
      },
      {
        "text": "拒绝预付培训贷",
        "safe": true
      }
    ],
    "explain": "先交钱再派单是培训贷陷阱，正规兼职不收费。"
  },
  {
    "scene": "裸聊木马APP",
    "prompt": "陌生人邀你裸聊？",
    "options": [
      {
        "text": "下载APP聊一聊",
        "safe": false
      },
      {
        "text": "立即拒绝并拉黑",
        "safe": true
      }
    ],
    "explain": "裸聊APP藏木马，录屏敲诈，拒绝拉黑不留痕。"
  },
  {
    "scene": "陌生Wi-Fi钓鱼",
    "prompt": "连免费公共Wi-Fi？",
    "options": [
      {
        "text": "连上就登网银",
        "safe": false
      },
      {
        "text": "不连不输敏感信息",
        "safe": true
      }
    ],
    "explain": "陌生Wi-Fi可被伪造窃取账号，敏感操作走流量。"
  },
  {
    "scene": "屏幕共享关续费",
    "prompt": "客服要你共享屏幕？",
    "options": [
      {
        "text": "拒绝共享挂断",
        "safe": true
      },
      {
        "text": "照做帮关续费",
        "safe": false
      }
    ],
    "explain": "共享屏幕等于交出验证码，正规客服绝不要求。"
  },
  {
    "scene": "长辈神药保健品",
    "prompt": "神药包治百病？",
    "options": [
      {
        "text": "先问医生再决定",
        "safe": true
      },
      {
        "text": "高价囤货治病",
        "safe": false
      }
    ],
    "explain": "保健品不能治病，夸大疗效多为高价骗局。"
  },
  {
    "scene": "养老高息理财",
    "prompt": "养老理财年息20%？",
    "options": [
      {
        "text": "小额试试水",
        "safe": false
      },
      {
        "text": "高息必诈不投",
        "safe": true
      }
    ],
    "explain": "保本高息不存在，养老钱只走正规持牌机构。"
  },
  {
    "scene": "假冒孙辈急借钱",
    "prompt": "孙子急事要转账？",
    "options": [
      {
        "text": "先电话核实本人",
        "safe": true
      },
      {
        "text": "马上转钱救急",
        "safe": false
      }
    ],
    "explain": "冒充亲属借钱常见，务必回拨本人或家人确认。"
  },
  {
    "scene": "陌生二维码领福利",
    "prompt": "扫陌生码领红包？",
    "options": [
      {
        "text": "扫码填信息领取",
        "safe": false
      },
      {
        "text": "不扫不填信息",
        "safe": true
      }
    ],
    "explain": "陌生二维码可盗刷或引流，福利码多是诱饵。"
  },
  {
    "scene": "虚假网贷保证金",
    "prompt": "网贷要先交保证金？",
    "options": [
      {
        "text": "交钱放款快",
        "safe": false
      },
      {
        "text": "放款前收费即骗",
        "safe": true
      }
    ],
    "explain": "正规贷款不放款前收费，保证金是典型套路。"
  },
  {
    "scene": "机票退改签诈骗",
    "prompt": "航班取消要退款？",
    "options": [
      {
        "text": "点短信链接退款",
        "safe": false
      },
      {
        "text": "官方APP查改签",
        "safe": true
      }
    ],
    "explain": "退改签只走官方渠道，短信链接和客服电话多为假。"
  },
  {
    "scene": "医保停用短信",
    "prompt": "短信说医保卡停用？",
    "options": [
      {
        "text": "回拨短信电话问",
        "safe": false
      },
      {
        "text": "官方APP查状态",
        "safe": true
      }
    ],
    "explain": "短信电话多为假客服，查医保用官方APP或热线。"
  },
  {
    "scene": "免费领鸡蛋拉群",
    "prompt": "群里荐股稳赚？",
    "options": [
      {
        "text": "跟投小赚一笔",
        "safe": false
      },
      {
        "text": "退群不跟投",
        "safe": true
      }
    ],
    "explain": "领礼品群常变荐股杀猪盘，稳赚是话术。"
  },
  {
    "scene": "高薪配音培训贷",
    "prompt": "先学后付配音课？",
    "options": [
      {
        "text": "签分期慢慢还",
        "safe": false
      },
      {
        "text": "不签不明分期",
        "safe": true
      }
    ],
    "explain": "先学后付实为培训贷，退课难、利息高。"
  },
  {
    "scene": "裸聊木马APP",
    "prompt": "视频聊天要装软件？",
    "options": [
      {
        "text": "装官方聊天软件",
        "safe": true
      },
      {
        "text": "装对方发来的包",
        "safe": false
      }
    ],
    "explain": "对方发来的安装包多含木马，只装正规应用市场软件。"
  },
  {
    "scene": "陌生Wi-Fi钓鱼",
    "prompt": "商场Wi-Fi要验证？",
    "options": [
      {
        "text": "填银行卡验证",
        "safe": false
      },
      {
        "text": "不填敏感信息",
        "safe": true
      }
    ],
    "explain": "Wi-Fi验证索要银行卡是钓鱼，敏感信息不填。"
  },
  {
    "scene": "屏幕共享关续费",
    "prompt": "会员自动续费要关？",
    "options": [
      {
        "text": "按客服指引操作",
        "safe": false
      },
      {
        "text": "自己APP内取消",
        "safe": true
      }
    ],
    "explain": "关续费自己操作即可，别让陌生人远程或共享屏幕。"
  },
  {
    "scene": "长辈神药保健品",
    "prompt": "讲座送礼品卖药？",
    "options": [
      {
        "text": "听完买疗程",
        "safe": false
      },
      {
        "text": "不买不交钱",
        "safe": true
      }
    ],
    "explain": "会销送礼品卖高价保健品，疗效夸大不可信。"
  },
  {
    "scene": "养老高息理财",
    "prompt": "熟人推荐养老项目？",
    "options": [
      {
        "text": "查资质再决定",
        "safe": true
      },
      {
        "text": "熟人可靠就投",
        "safe": false
      }
    ],
    "explain": "熟人背书不等于合法，投资先查牌照资质。"
  },
  {
    "scene": "假冒孙辈急借钱",
    "prompt": "微信孙子要学费？",
    "options": [
      {
        "text": "语音视频确认",
        "safe": true
      },
      {
        "text": "直接转账过去",
        "safe": false
      }
    ],
    "explain": "账号可能被盗，转账前语音视频核实身份。"
  },
  {
    "scene": "陌生二维码领福利",
    "prompt": "快递单扫码返现？",
    "options": [
      {
        "text": "扫码领返现",
        "safe": false
      },
      {
        "text": "不扫直接丢弃",
        "safe": true
      }
    ],
    "explain": "快递返现码是刷单引流，扫码易被套信息。"
  }
];
