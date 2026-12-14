export type Equipment = { id?: string; name: string; status: string; muscle?: string; usage?: string; specs?: string; cover?: string; video?: string };
export type Zone = { id: string; name: string; description: string; icon?: string; equipment: Equipment[] };
export const defaultZones: Zone[] = [
  { id: 'cardio', name: '有氧训练区', description: '提升心肺，唤醒身体', icon: '心肺', equipment: [
    { name: '跑步机', status: '可用', muscle: '腿部 · 心肺', usage: '适合热身、快走和跑步', specs: '速度、坡度可调' },
    { name: '椭圆机', status: '可用', muscle: '全身 · 心肺', usage: '低冲击有氧训练', specs: '阻力可调' },
    { name: '动感单车', status: '维修中', muscle: '腿部 · 心肺', usage: '适合室内骑行训练', specs: '阻力可调' }] },
  { id: 'strength', name: '力量训练区', description: '循序渐进，打造力量', icon: '力量', equipment: [
    { name: '史密斯机', status: '可用', muscle: '腿部 · 胸部', usage: '辅助完成深蹲和卧推', specs: '配重片可调' },
    { name: '高位下拉器', status: '可用', muscle: '背部 · 手臂', usage: '适合背部拉力训练', specs: '插销配重可调' },
    { name: '坐姿推胸器', status: '维修中', muscle: '胸部 · 肩部', usage: '适合胸部推举训练', specs: '插销配重可调' }] },
  { id: 'free', name: '自由重量区', description: '灵活组合，进阶训练', icon: '自由', equipment: [
    { name: '哑铃架', status: '可用', muscle: '全身', usage: '可搭配多种自由重量动作', specs: '多种重量可选' },
    { name: '可调节训练凳', status: '可用', muscle: '胸部 · 核心', usage: '辅助卧推及多种力量训练', specs: '靠背角度可调' }] },
  { id: 'stretch', name: '拉伸放松区', description: '训练前后，舒展身心', icon: '舒展', equipment: [
    { name: '瑜伽垫', status: '可用', muscle: '全身', usage: '适合拉伸与地面训练', specs: '自由取用' },
    { name: '泡沫轴', status: '可用', muscle: '全身', usage: '辅助肌肉放松', specs: '不同硬度可选' }] }
];
