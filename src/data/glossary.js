// 术语词典：每个词条 = 一句话解释 + 生活化类比 + 相关词
export const glossary = [
  {
    term: 'A股',
    category: '基础概念',
    short: '在中国内地交易所上市、以人民币计价交易的股票。',
    analogy: '就像在国内超市里买到的商品，用人民币标价、按国内规矩买卖。',
    related: ['证券交易所', '涨跌停']
  },
  {
    term: '股票',
    category: '基础概念',
    short: '公司所有权的一部分，买股票就等于当这家公司的小股东。',
    analogy: '和朋友合伙开奶茶店，你出钱占 10%，这家店赚钱或亏钱都跟你有关。',
    related: ['股东', '分红']
  },
  {
    term: '股东',
    category: '基础概念',
    short: '持有公司股票的人，也就是公司的所有者之一。',
    analogy: '奶茶店的几位合伙人，都是这家店的"股东"。',
    related: ['股票', '分红']
  },
  {
    term: 'IPO',
    category: '基础概念',
    short: '首次公开募股，指公司第一次把股票卖给公众投资者。',
    analogy: '奶茶店原来只有几个合伙人，现在把一部分"股份"公开发售给更多人。',
    related: ['一级市场', '上市']
  },
  {
    term: '上市',
    category: '基础概念',
    short: '公司获准在证券交易所挂牌，让股票可以被公开买卖。',
    analogy: '小店通过了"质检"，拿到资格在正规大商场里摆摊卖股份。',
    related: ['IPO', '证券交易所']
  },
  {
    term: '分红',
    category: '基础概念',
    short: '公司赚了钱，按你持有的股份比例分给你一部分现金。',
    analogy: '奶茶店年底结算赚了钱，合伙人按出资比例分钱。',
    related: ['股东', '股息率']
  },
  {
    term: '证券交易所',
    category: '基础概念',
    short: '组织和管理股票买卖的官方场所，A股主要有沪深北三家。',
    analogy: '菜市场是买卖蔬菜的场所，交易所是买卖股票的场所。',
    related: ['A股', '一级市场', '二级市场']
  },
  {
    term: '一级市场',
    category: '基础概念',
    short: '公司首次发行股票、把股份卖给第一批投资者的市场。',
    analogy: '奶茶店第一次向外界发售股份的环节。',
    related: ['IPO', '二级市场']
  },
  {
    term: '二级市场',
    category: '基础概念',
    short: '股民之间互相买卖股票的市场，也就是我们日常交易的地方。',
    analogy: '第一批拿到股份的人，再转手卖给其他人，这个转手市场就是二级市场。',
    related: ['一级市场', '证券交易所']
  },
  {
    term: 'T+1',
    category: '风险合规',
    short: 'A股规则：当天买入的股票，要等下一个交易日才能卖出。',
    analogy: '今天买的东西，最快明天才能退货转卖。',
    related: ['交易日', '涨跌停']
  },
  {
    term: '交易日',
    category: '基础概念',
    short: '证券交易所开门营业的日子，通常是周一至周五（法定节假日除外）。',
    analogy: '商场正常开门营业的日子。',
    related: ['T+1']
  },
  {
    term: '涨跌停',
    category: '风险合规',
    short: '交易所为单日价格波动设置的上限/下限，主板约 ±10%。',
    analogy: '游乐场的过山车有轨道护栏，价格也不能一天涨跌"飞出天际"。',
    related: ['A股', 'T+1']
  },
  {
    term: 'K线',
    category: '技术分析',
    short: '记录一段时间内价格走势的图，一根蜡烛显示开盘、最高、最低、收盘四个价。',
    analogy: '每根K线像体温计，一眼看出这段时间"开盘多少、最高最低、收盘多少"。',
    related: ['阳线', '阴线', '均线']
  },
  {
    term: '阳线',
    category: '技术分析',
    short: '收盘价高于开盘价、价格上涨的K线，A股习惯用红色表示。',
    analogy: '今天比早上卖得贵，代表行情偏强。',
    related: ['K线', '阴线']
  },
  {
    term: '阴线',
    category: '技术分析',
    short: '收盘价低于开盘价、价格下跌的K线，A股习惯用绿色表示。',
    analogy: '今天比早上卖得便宜，代表行情偏弱。',
    related: ['K线', '阳线']
  },
  {
    term: '均线（MA）',
    aliases: ['均线', 'MA'],
    category: '技术分析',
    short: '过去若干天收盘价的平均值连成的线，如 MA5、MA20。',
    analogy: '把最近 5 天的平均成绩连起来，比单次成绩更能看出趋势。',
    related: ['K线', '技术面']
  },
  {
    term: '市盈率（PE）',
    aliases: ['市盈率', 'PE'],
    category: '基本面',
    short: '股价除以每股收益，衡量为赚 1 元利润需要付多少股价。',
    analogy: '一台"赚钱机器"的价格标签：20 倍 PE 意味着花 20 元买它每年赚 1 元。',
    related: ['基本面', '市净率']
  },
  {
    term: '市净率（PB）',
    aliases: ['市净率', 'PB'],
    category: '基本面',
    short: '股价与每股净资产的比值，衡量价格相对公司"家底"贵不贵。',
    analogy: '这家公司账上家底值 10 元，现在卖 15 元，就是 1.5 倍 PB。',
    related: ['基本面', '市盈率']
  },
  {
    term: '股息率',
    category: '基本面',
    short: '每股分红除以股价，衡量"光靠分红每年能拿回多少"。',
    analogy: '把钱存在"公司银行"，每年给的年利率。',
    related: ['分红', '基本面']
  },
  {
    term: '成交量',
    category: '技术分析',
    short: '一段时间内成交的股票数量，量大说明买卖活跃。',
    analogy: '集市上的成交笔数，人越多说明这个摊位越热闹。',
    related: ['换手率', '分时图']
  },
  {
    term: '换手率',
    category: '技术分析',
    short: '成交量占流通股本的比例，反映股票的活跃程度。',
    analogy: '一支股票一天内"换了多少主人"，换手越高越热闹。',
    related: ['成交量', '流通股']
  },
  {
    term: '分时图',
    category: '技术分析',
    short: '显示当天每一分钟价格走势的图，配合均价线使用。',
    analogy: '今天的"心电监护仪"，实时显示价格脉搏。',
    related: ['成交量', '盘口']
  },
  {
    term: '盘口',
    category: '技术分析',
    short: '买卖双方挂出的实时报价队列，如买一、卖一。',
    analogy: '柜台前排队的买家和卖家，各自报出想要的价钱。',
    related: ['限价单', '市价单']
  },
  {
    term: '限价单',
    category: '技术分析',
    short: '指定一个价格才成交的委托，价格不合适就挂在那里等。',
    analogy: '你想 10 元买，只出 10 元，贵了宁可不要。',
    related: ['市价单', '盘口']
  },
  {
    term: '市价单',
    category: '技术分析',
    short: '按当前市场上最合适的价格立即成交的委托。',
    analogy: '不管多少钱，先买到手再说，追求速度不追求价格。',
    related: ['限价单', '盘口']
  },
  {
    term: '佣金',
    category: '基本面',
    short: '券商收取的交易手续费，买卖双向收取。',
    analogy: '在商场寄售，商场按成交额抽成。',
    related: ['印花税', '交易费用']
  },
  {
    term: '印花税',
    category: '基本面',
    short: '政府针对股票交易征收的税，A股目前只在卖出时收取。',
    analogy: '卖东西要交的"交易税"。',
    related: ['佣金', '交易费用']
  },
  {
    term: '仓位',
    category: '基本面',
    short: '你投入股票的钱占可用于投资总资金的比例。',
    analogy: '一顿饭把多少预算花在点菜上，就是"仓位"。',
    related: ['分散投资', '止损']
  },
  {
    term: '止损',
    category: '风险合规',
    short: '价格跌到预设位置就卖出，防止亏损继续扩大。',
    analogy: '水快满到警戒线就关闸，别等到淹了才处理。',
    related: ['仓位', '风险']
  },
  {
    term: '止盈',
    category: '风险合规',
    short: '价格涨到目标位置就卖出，把利润落袋。',
    analogy: '果子熟了先摘下来，别等烂在树上。',
    related: ['止损', '仓位']
  },
  {
    term: '分散投资',
    category: '风险合规',
    short: '不要把资金押在单只股票上，通过多只、多行业降低风险。',
    analogy: '鸡蛋不要放在同一个篮子里。',
    related: ['仓位', '风险']
  },
  {
    term: '蓝筹股',
    category: '基础概念',
    short: '规模大、经营稳健、知名度高的公司股票。',
    analogy: '班里稳定拿高分的"尖子生"。',
    related: ['龙头股', '基本面']
  },
  {
    term: '龙头股',
    category: '基础概念',
    short: '某个行业里地位领先、常被资金关注的代表性公司股票。',
    analogy: '行业里的"带头大哥"。',
    related: ['蓝筹股']
  },
  {
    term: 'ST',
    category: '风险合规',
    short: '财务状况或经营出现异常的股票，交易所加注风险警示。',
    analogy: '超市里贴上"注意保质期"标签的商品，需要格外小心。',
    related: ['涨跌停', '风险']
  },
  {
    term: '科创板',
    category: '基础概念',
    short: '上交所面向科技创新型企业的板块，涨跌幅限制 20%。',
    analogy: '科技园里专为高成长科技公司设置的"新摊位"。',
    related: ['创业板', '涨跌停']
  },
  {
    term: '创业板',
    category: '基础概念',
    short: '深交所面向成长型创新创业企业的板块，涨跌幅限制 20%。',
    analogy: '专为有潜力的年轻公司设置的"孵化摊位"。',
    related: ['科创板', '涨跌停']
  },
  {
    term: '基本面',
    category: '基本面',
    short: '分析公司本身好不好：赚钱能力、财务状况、行业前景等。',
    analogy: '相亲先看对方的人品、收入和家庭，而不是只看打扮。',
    related: ['市盈率', '技术面']
  },
  {
    term: '技术面',
    category: '技术分析',
    short: '通过历史价格和成交量走势来预测未来，如K线、均线。',
    analogy: '看一个人过去走路习惯，推测他接下来往哪走。',
    related: ['K线', '均线', '基本面']
  },
  {
    term: '融资融券',
    category: '风险合规',
    short: '向券商借钱买股（融资）或借券卖出（融券），本质是加杠杆。',
    analogy: '借钱炒股，赚了放大收益，亏了也会放大亏损，还可能被强制平仓。',
    related: ['杠杆', '风险']
  },
  {
    term: '杠杆',
    category: '风险合规',
    short: '用借来的钱放大投资金额，放大收益的同时也放大亏损。',
    analogy: '开车加了涡轮增压，速度更快，但刹车不好更危险。',
    related: ['融资融券', '风险']
  },
  {
    term: '内幕消息',
    category: '风险合规',
    short: '未公开的、能影响股价的公司重大信息；利用它交易是违法的。',
    analogy: '考试前偷看试卷答案，违规且会被处罚。',
    related: ['风险', '骗局']
  },
  {
    term: '杀猪盘',
    category: '风险合规',
    short: '骗子先让你尝到甜头，再诱导大额投入后卷款跑路的骗局。',
    analogy: '先喂糖再宰杀，典型的"养猪再杀"。',
    related: ['骗局', '风险']
  },
  {
    term: '骗局',
    category: '风险合规',
    short: '以虚假承诺骗取钱财的套路，如荐股群、杀猪盘、虚假平台等。',
    analogy: '精心设计好的陷阱，用「稳赚」「内幕」当诱饵等你上钩。',
    related: ['杀猪盘', '内幕消息', '风险']
  },
  {
    term: '量比',
    category: '技术分析',
    short: '当天成交量与过去 5 日平均成交量的比值，衡量当天交投的活跃程度。',
    analogy: '今天摊位的人气比平时热闹几倍，量比就是那个「几倍」。',
    related: ['成交量', '换手率']
  },
  {
    term: '流通股',
    category: '基础概念',
    short: '可以在二级市场自由买卖的股票数量，不含被锁定暂不可交易的股份。',
    analogy: '店铺里「上架可卖」的那部分商品，锁在仓库里暂不出售的不算。',
    related: ['换手率', '二级市场']
  },
  {
    term: '风险',
    category: '风险合规',
    short: '投资中可能发生亏损或不利情况的可能性，无法完全消除，只能管理。',
    analogy: '过马路可能遇到意外，系好安全带、看红绿灯可以把风险降到最低。',
    related: ['止损', '分散投资']
  },
  {
    term: '交易费用',
    category: '基本面',
    short: '买卖股票产生的各项成本，主要包括佣金、印花税、过户费。',
    analogy: '去菜市场买菜，除了菜钱还要付摊位费和税费。',
    related: ['佣金', '印花税']
  }
]

const glossaryMap = new Map()
for (const g of glossary) {
  glossaryMap.set(g.term, g)
  for (const a of g.aliases || []) glossaryMap.set(a, g)
}

export function getGlossaryTerm(term) {
  return glossaryMap.get(term) || null
}

export function searchGlossary(keyword, category) {
  const kw = (keyword || '').trim().toLowerCase()
  return glossary.filter((g) => {
    // 分类筛选：传 'all' 或空表示不筛选
    if (category && category !== 'all' && g.category !== category) return false
    // 关键词筛选：空关键词返回全部
    if (!kw) return true
    return [g.term, ...(g.aliases || []), g.short].some((t) => t.toLowerCase().includes(kw))
  })
}
