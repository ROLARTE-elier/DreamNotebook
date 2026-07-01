export const NEGATIVE_PROMPT = 'blurry, low quality, text, watermark, ugly, distorted, pixelated, oversaturated, bad composition, cluttered, noisy, dark, boring, simple background, poorly drawn'

export const RATIO_SIZES = {
  '16:9': { w: 1024, h: 576 },
  '9:16': { w: 576, h: 1024 },
  '1:1': { w: 1024, h: 1024 },
  '4:5': { w: 896, h: 1120 }
}

export const RATIOS = [
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '1:1', label: '1:1' },
  { value: '4:5', label: '4:5' }
]

export const CONTENT_TYPES = [
  { id: 'image', name: '图片', icon: '🖼️', description: '生成图像内容' },
  { id: 'video', name: '视频', icon: '🎬', description: '生成视频内容' }
]

export const VIDEO_DURATIONS = [
  { value: '5s', label: '5秒', duration: 5 },
  { value: '10s', label: '10秒', duration: 10 }
]

export const PROVIDERS = [
  { id: 'agnes', name: 'Agnes AI', icon: '🌟', supportedTypes: ['image', 'video'], description: '新加坡SapiensAI推出，免费开放文本、图像、视频三大模态API' },
  { id: 'pollinations', name: 'Pollinations', icon: '🌸', supportedTypes: ['image', 'video'], description: '免费开源平台，支持文生图和文生视频' },
  { id: 'doubao', name: '豆包', icon: '🤖', supportedTypes: ['image', 'video'] }
]

export const DREAM_REPLIES = [
  '你的梦境听起来如此美妙，仿佛置身于一片星空之下，每一颗星星都在轻轻闪烁。在这个梦里，时间仿佛静止了，只有你和那片无尽的星海。',
  '这个梦让我想起了一句古老的传说——当你在梦里遇见会发光的生物，那是你的守护灵在向你传递讯息。你愿意告诉我更多关于这个梦境的细节吗？',
  '梦境是潜意识的一面镜子，你所看到的每一个画面都可能藏着内心深处的渴望。在那片花海中，你感受到了怎样的气息？',
  '多么奇幻的梦啊！飘浮的城堡、流淌的星光，这些都是创造力的象征。也许你的内心正在孕育着一些美丽的想法。',
  '在梦境的世界里，一切皆有可能。你可以飞翔，可以穿越时间，可以与万物对话。这个梦想告诉你什么呢？',
  '我能感受到这个梦境中充满了温柔的能量。那些发光的萤火虫，那些轻柔的云朵，仿佛都在诉说着某种深深的安宁。',
  '梦境就像一首没有歌词的诗，每个画面都是一个意象。你愿意和我一起，慢慢解读这首诗吗？',
  '这个梦让我想到了"平行宇宙"的概念——也许在另一个世界里，这一切都是真实存在的。而你，只是恰好穿越到了那里。',
  '多么美丽的意象啊！在梦境的花园里，每一朵花都有它的故事。你想先听哪一朵花的故事呢？',
  '我想，做这样的梦的人，内心一定住着一个温柔的孩子。这个孩子喜欢星空、喜欢魔法、喜欢一切美好的事物。对吗？'
]

export const MOODS = [
  { value: 'dreamy', label: '梦幻', color: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20' },
  { value: 'peaceful', label: '宁静', color: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20' },
  { value: 'mysterious', label: '神秘', color: 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20' },
  { value: 'nostalgic', label: '怀旧', color: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20' },
  { value: 'whimsical', label: '奇幻', color: 'bg-gradient-to-br from-pink-500/20 to-purple-500/20' },
  { value: 'serene', label: '安详', color: 'bg-gradient-to-br from-teal-500/20 to-green-500/20' }
]

export const STYLES = [
  { id: 'realistic', name: '写实', icon: '🎨', prompt: 'photorealistic, ultra detailed, cinematic lighting, 8K, professional photography' },
  { id: 'anime', name: '动漫', icon: '✨', prompt: 'anime style, Studio Ghibli, vibrant colors, cel shading, beautiful composition' },
  { id: 'watercolor', name: '水彩', icon: '🎭', prompt: 'watercolor painting, soft brush strokes, dreamy, delicate, artistic' },
  { id: 'oil', name: '油画', icon: '🖼️', prompt: 'oil painting, classic art, brush texture, dramatic lighting, masterpiece' },
  { id: 'digital', name: '数字艺术', icon: '💻', prompt: 'digital art, concept art, futuristic, neon, cyberpunk aesthetic' },
  { id: 'sketch', name: '素描', icon: '✏️', prompt: 'pencil sketch, black and white, detailed line art, artistic drawing' },
  { id: 'fantasy', name: '奇幻', icon: '🧙', prompt: 'fantasy art, magical, mystical, ethereal, otherworldly, enchanted' },
  { id: 'surreal', name: '超现实', icon: '🌌', prompt: 'surrealism, dreamlike, abstract, thought-provoking, Salvador Dali style' },
  { id: 'vintage', name: '复古', icon: '📷', prompt: 'vintage, retro, nostalgic, old photo, sepia tones, classic' },
  { id: 'minimalist', name: '极简', icon: '⬜', prompt: 'minimalist, clean, simple, modern, geometric, abstract' },
  { id: 'pixel', name: '像素', icon: '🎮', prompt: 'pixel art, 8-bit, retro game style, colorful, nostalgic' },
  { id: 'cyberpunk', name: '赛博朋克', icon: '🌃', prompt: 'cyberpunk, neon lights, futuristic city, dystopian, high tech' },
  { id: 'steampunk', name: '蒸汽朋克', icon: '⚙️', prompt: 'steampunk, Victorian era, gears, brass, retro-futuristic' },
  { id: 'nature', name: '自然', icon: '🌿', prompt: 'nature photography, lush greenery, vibrant, serene landscapes' },
  { id: 'abstract', name: '抽象', icon: '🎲', prompt: 'abstract art, colorful, geometric patterns, modern, contemporary' },
  { id: 'horror', name: '恐怖', icon: '👻', prompt: 'horror, dark, eerie, spooky, mysterious, atmospheric' }
]

export const INSPIRATIONS = [
  '我梦见一个图书馆里的图书四处飘着',
  '梦到一条大黑蛇看着我',
  '昨晚梦见自己在云端上走路',
  '我梦见家里的猫会说话了',
  '梦到一片全是糖果的森林',
  '我梦见时间倒流回到了小时候',
  '梦到自己在海底的城市里生活',
  '昨晚梦见月亮变成了一个巨大的眼睛',
  '我梦见书里的文字都飞出来了',
  '梦到一个全是镜子的迷宫',
  '我梦见自己变成了一只鸟',
  '梦到星空下有一座发光的城堡',
  '昨晚梦见雨滴变成了钻石',
  '我梦见花朵在跟我聊天',
  '梦到一个没有颜色的世界',
  '我梦见自己飞到了月球上',
  '梦到一条会发光的河流',
  '昨晚梦见所有的星星都掉下来了',
  '我梦见自己在一个巨大的钟表里',
  '梦到森林里的小精灵在跳舞',
  '我梦见云朵变成了棉花糖',
  '梦到一个全是书的海洋',
  '昨晚梦见自己变成了透明人',
  '我梦见彩虹是一座桥',
  '梦到一只巨大的蝴蝶载着我飞'
]

export const TIPS = [
  '添加细节描述让画面更生动',
  '尝试加入光影效果',
  '描述场景中的氛围',
  '加入人物或生物增添故事感'
]
