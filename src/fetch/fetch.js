/*
 * @Author: wangyao
 * @Date: 2019-07-30 10:44:20
 * @Last Modified by: wangyao
 * @Last Modified time: 2021-05-19 14:35:17
 */
export default {
  telunique: "user/telunique/", //判断手机号是否唯一
  messCode: "user/mess_code/", //注册获取短信验证码
  userunique: "user/userunique/", //判断用户名唯一性
  register: "user/register/", //注册
  user_register: "membership/register/", // 带邀请码的注册接口
  login: "user/login/", //手机号、邮箱、用户名登录
  getLoginCode: "user/get_login_code/", //短信验证码登录
  mcodeLogin: "user/mcode_login/", //短信登录
  wx_login: "miniprog/wx_login", // 扫码登录
  bind_wx: "/miniprog/bind_wx", // 平台账号绑定微信
  unbind_wx: "/miniprog/unbind_wx", // 解除绑定微信
  unbind_mess: "/miniprog/unbind_mess", // 发送解除绑定微信的短信验证码
  getRetrieveCode: "user/get_retrieve_code/", //找回密码的短信验证码
  retrieveLogin: "user/retrieve_login/", //更新密码并登陆
  userindex: "user/userindex/", //渲染首页右上角用户信息
  sbutton: "user/sbutton/", //签到按钮显示
  usercenter: "user/usercenter/", //个人中心信息
  sign: "user/sign", //首页签到
  avatar: "user/avatar/", //用户上传头像
  modify: "user/modify/", //修改个人信息
  sendModifyPass: "user/send_modify_pass/", //安全设置验证短信
  modifyPass: "user/modify_pass/", //修改账户密码
  sendConfirmMcode: "user/send_confirm_mcode/", //修改手机号验证是否本人操作
  confirmMessCode: "user/confirm_mess_code/", //修改手机号校验验证码
  sendModifyMobile: "user/send_modify_mobile/", //给新手机号发验证短信
  modifyMobile: "user/modify_mobile/", //修改手机号
  sendConfirmEmail: "user/send_confirm_email/", //发送邮箱验证码
  modifyEmail: "user/modify_email/", //验证邮箱验证码并更新邮箱
  safePage: "user/safe_page/", //安全设置
  uploadlocal: "plot/uploadlocal/", //上传本地文件(返回全部数据)
  boxplot: "plot/boxplot/", //提交盒型图
  updateboxplot: "plot/updateboxplot/", //更新盒型图
  samplefile: "plot/samplefile/", //盒型图示例文件
  heatmap: "plot/heatmap/", //提交热图
  updateheatmap: "plot/updateheatmap/", //更新热图
  treeplot: "plot/treeplot/", //提交树状图
  updatetreeplot: "plot/updatetreeplot/", //更新树状图
  flowerplot: "plot/flowerplot/", //提交花瓣图
  updateflower: "plot/updateflower/", //更新花瓣图
  barplotSample: "plot/barplot_sample/", //柱状图示例文件
  barplotLocal: "plot/barplot_local/", //柱状图本地文件
  barplot: "plot/barplot/", //柱状图
  pieplotSample: "plot/pieplot_sample/", //饼状图示例文件
  pieplotLocal: "plot/pieplot_local/", //饼状图本地文件
  pieplot: "plot/pieplot/", //饼状图
  vennplotSample: "plot/vennplot_sample/", //韦恩图示例文件
  vennplotLocal: "plot/vennplot_local/", //韦恩图本地文件
  vennplot: "plot/vennplot/", //韦恩图绘图
  networkSample: "plot/network_sample/", //网络图示例文件
  networkLocal: "plot/network_local/", //网络图本地数据文件
  network: "plot/network/", //网络图绘制
  chordplotSample: "plot/chordplot_sample/", //和弦图示例文件
  chordplotLocal: "plot/chordplot_local/", //和弦图本地数据文件
  chordplot: "plot/chordplot/", //和弦图绘制
  pcaplot: "plot/pcaplot/", //提交主成分图绘图
  updatepcaplot: "plot/updatepcaplot/", //更新主成分图
  pcaplot3d: "plot/3dpcaplot/", //3d主成分绘图
  update3dpca: "plot/update3dpca/", //更新3d主成分绘图
  pienetwork_sample: "plot/pienetwork_sample/", //饼状网络图数据文件、示例图片获取
  pienetwork: "plot/pienetwork/", //饼状网络图
  update_pienetwork: "plot/update_pienetwork/", //更新饼状网络图
  mutuboxplot_sample: "plot/mutuboxplot_sample/", //交互盒形图示例
  mutubox_local: "plot/mutubox_local/", //交互盒形图本地文件
  mutuboxplot: "plot/mutuboxplot/", //交互盒形图绘制
  nmdsplot: "plot/nmdsplot/", //提交NMDS绘图
  update_nmdsplot: "plot/update_nmdsplot/", //更新NMDS绘图
  abundanceplot: "plot/abundanceplot/", //丰度图绘图
  update_abundance: "plot/update_abundance/", //更新丰度图绘图
  showplottool: "plot/showplottool/", //绘图工具总览
  plotrecommon: "user/plot_recommon/", //绘图工具最新推荐
  plotapply: "user/plot_apply/", //用户绘图工具应用记录
  plotprocess: "user/plot_process/", //用户绘图项目进展状态显示
  plotproject: "plot/plotproject/", //获取用户绘图项目
  getfolder: "plot/getfolder/", //项目ID获取结果文件目录
  delplotproject: "plot/delplotproject/", //删除用户绘图项目
  downloadfile: "plot/downloadfile/", //下载用户项目结果数据
  showplotpara: "plot/showplotpara/", //绘图项目参数展示
  searchplotproject: "plot/searchplotproject/", //项目搜索
  uploadMydata: "plot/upload_mydata/", //项目数据部分---用户上传个人数据
  buildFolder: "plot/build_folder/", //用户项目数据---新建文件夹
  showdata: "plot/showdata", //项目数据文件展示
  project_file: "plot/project_file/", //绘图项目ID获取项目结果文件
  get_fileinfo: "plot/get_fileinfo/", //根据文件夹路径获取文件夹中文件的详细信息
  delfile: "plot/delfile/", //删除项目结果文件
  previewplot: "plot/previewplot/", //绘图预览
  person_data: "plot/person_data/", //云端个人数据目录获取
  public_data: "plot/public_data/", //云端公共数据目录获取
  project_data: "plot/project_data/", // 项目数据
  show_file: "plot/show_file/", // 云端文件上传
  select_pdata: "plot/select_pdata/", //选择云端个人数据(返回全部数据)
  barplot_yun: "plot/barplot_yun/", //柱状图使用云端数据绘图
  pieplot_yun: "plot/pieplot_yun/", //饼状图使用云端数据绘图
  vennplot_yun: "plot/vennplot_yun/", //韦恩图使用云端文件绘图
  chorplot_yun: "plot/chorplot_yun/", //和弦图使用云端文件绘图
  network_yun: "plot/network_yun/", //网络图使用云端文件绘图
  upload_userfile: "plot/upload_userfile/", //上传用户文件
  mutubox_yun: "plot/mutubox_yun/", //交互盒形图使用云端数据绘图
  storage: "plot/storage/", //用户存储空间统计
  rename_file: "plot/rename_file/", //文件重命名
  preview: "plot/preview/", // 文件预览
  preview_js: "plot/preview_js/", // 文件预览js
  mivdiv_index: "micdiv/mivdiv_index/", // 微生物多样性分析平台介绍信息
  upload_sequence: "micdiv/upload_sequence/", // 用户上传序列文件
  upload_group: "micdiv/upload_group/", // 用户上传分组文件
  get_yun_seq: "micdiv/get_yun_seq/", // 获取云端序列文件目录
  sample_seq: "micdiv/sample_seq/", //用户选择示例文件目录
  seq_table: "micdiv/seq_table/", // 生成序列文件编辑表
  seq_tsvlink: "micdiv/seq_tsvlink/", // 生成编辑表的下载链接
  upload_seqtsv: "micdiv/upload_seqtsv/", // 用户上传编辑后的tsv文件
  sample_group: "micdiv/sample_group/", //用户选择示例文件目录
  group_table: "micdiv/group_table/", //生成分组文件编辑页面
  save_group: "micdiv/save_group/", // 用户编辑分组信息并保存
  save_flow: "micdiv/save_flow/", //保存流程
  operate_flow: "micdiv/operate_flow/", //运行流程
  analysis_project: "micdiv/analysis_project/", //获取用户分析项目
  inner_analysis_project: "micdiv/inner/", // 获取内部用户分析项目
  com_search: "micdiv/com_search/", // 用户普通项目搜索
  inner_search: "micdiv/inner_search/", // 用户内部项目搜索
  mdpro_datafile: "micdiv/mdpro_datafile/", // 获取技术用户分析项目结果文件
  common_datafile: "micdiv/common_datafile/", // 获取普通用户分析项目结果文件
  get_sampleinfo: "micdiv/get_sampleinfo/", // 根据项目ID和datasource来获取sample_info信息
  delanalyproject: "micdiv/delanalyproject/", // 删除用户分析项目
  start_flow: "micdiv/start_flow/", //启动分析项目
  upload_otu: "micdiv/upload_otu/", // 上传本地OTU表格
  upload_group_table: "micdiv/upload_group_table/", // 上传本地分组文件
  upload_tree: "micdiv/upload_tree/", // 上传本地树形文件
  out_sample: "micdiv/out_sample/", // 选择示例OTU数据
  feedback: "message/feedback/", // 用户提交反馈信
  mess_list: "message/mess_list/", // 用户获取反馈信列表
  mess_pic: "message/mess_pic/", //用户反馈信上传、粘贴图片
  mess_attach: "message/mess_attach/", // 用户反馈信上传附件
  mess_table: "message/mess_table/", // 用户删除反馈信列表
  content: "message/content/", // 用户查看反馈信详情
  admin_inmail: "message/admin_inmail/", // 管理员获取站内信列表
  inmail: "message/inmail/", // 管理员删除站内信
  sys_mess: "message/sys_mess/", // 管理员发布站内信
  reply: "message/reply/", // 管理员回复用户消息
  user_inmail: "message/user_inmail/", // 用户站内信列表
  inmail_content: "message/inmail_content/", // 管理员站内信详情
  admin_feedback: "message/admin_feedback/", // 管理员标记反馈信已读或者未读
  admin_mark_feedback: "message/admin_mark_feedback/", // 管理员标记反馈信已读或者未读
  feed_content: "message/feed_content/", // 用户和管理员获取反馈信内容详情
  del_user_inmail: "message/del_user_inmail/", // 用户删除站内信
  mark_user_inmail: "message/mark_user_inmail/", // 用户标记站内信已读未读
  user_inmail_content: "message/user_inmail_content/", // 用户获取站内信详情
  recommon: "micdiv/recommon/", // 云分析推荐
  process: "micdiv/process/", // 分析项目进展
  record: "micdiv/record/", //  分析应用记录
  scatter_sample: "plot/scatter_sample/", // 交互散点图示例数据获取
  scatter_local: "plot/scatter_local/", // 交互散点图使用本地数据文件
  scatter_yun: "plot/scatter_yun/", // 交互散点图使用云端数据（云端个人数据目录）
  scatter: "plot/scatter/", // 交互散点图绘图
  new_unique: "doc/new_unique/", // 新建文档——标题唯一性校验
  sub_class: "doc/sub_class/", // 获取文档子级标签
  doc_images: "doc/images/", // 文档粘贴图片或者上传图片
  document: "doc/document/", // 发布文档
  doc_list: "doc/doc_list/", // 获取文档列表(云图汇、云分析、云学院共用一个接口！)
  deldoc: "doc/deldoc/", // 删除文档
  update_unique: "doc/update_unique/", // 更新文档标题唯一性校验
  update_doc: "doc/update_doc/", // 更新文档
  show_doc: "doc/show_doc/", // 展示列表获取
  analysis_demo: "imdiv/demo/",
  down_sample: "plot/down_sample/", // 下载示例文件
  tool_search: "plot/tool_search/", // 云图汇搜索
  shared_user: "imdiv/shared_user/", // 用户共享项目列表
  share: "imdiv/share/", // 分享项目
  share_list: "imdiv/share_list/", // 用户共享项目列表
  del_share: "imdiv/del_share/", // 用户删除共享项目
  statistics_active: "/user/active/", // 统计用户登录量
  task_state: "imdiv/task_state/", // 分析任务状况汇总
  task_polling: "imdiv/task_polling/", // 分析任务轮询
  trans_task_state: "trans/monitor/task_state/", // 转录组轮询
  // del_record: "imdiv/del_record/" // 删除分析记录
  dashboard: "plottool/dashboard/", // 获取绘图工具数据
  thumbs_up: "plottool/dashboard/thumbs_up/", // 点赞接口
  tool_link: "doc/tool_link/", // 根据绘图工具名称获取帮助文档链接
  doc: "doc/", // 创建文档时生成doc_id
  alter_proname: "imdiv/alter_proname/", // 云分析项目名称修改
  carmap: "/banner/carmap/", // 获取banner
  plot_words: "/plottool/plot_words/", // 搜索关键词记录
  used_space: "user/used_space/", // 统计文件大小

  achievement: "membership/achievement/", // 邀请成就
  honor: "membership/honor/", // 邀请荣誉榜
  checkcode: "membership/checkcode/", // 验证邀请码

  scb: "scb/scb_demo/"
};
