import React, { Component } from "react";
import { Tabs, Modal, Menu, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import "../../style/diversityAnalysis";
const breadcrumb = ["微生物群落多样性组成谱分析"];
const { TabPane } = Tabs;
// 定时器
let timer = null;
// 结果示例
const result = [
  {
    title: "分类等级树",
    img: require("./../../image/classification_tree.jpg")
  },
  {
    title: "进化树分析",
    img: require("./../../image/evo_tree_analysis.jpg")
  },
  {
    title: "Beta多样性层次聚类分析",
    img: require("./../../image/clustering_analysis.jpg")
  },
  {
    title: "随机森林分析",
    img: require("./../../image/forest_analysis.jpg")
  },
  {
    title: "关联网络的模块化分析",
    img: require("./../../image/modular_analysis.jpg")
  },
  {
    title: "PICRUSt2预测代谢通路的物种组成分析",
    img: require("./../../image/spe_composition_analysis.jpg")
  }
];

const featureArr = [
  {
    title: "基于QIIME2 突破QIIME2",
    children: [
      "本可视化系统以QIIME2为内核，完美支持目前最新最前沿的微生物组分析方法，共包含序列处理分析、物种组成分析、Alpha/Beta多样性分析、网络分析和功能预测等7大模块，数十种最前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并率先实现在线交互分析，使分析结果呈现更加形象、直观！全新的交互分析流程，给您不一样的酷炫体验！"
    ]
  },
  {
    title: "分组方案 任意调整",
    children: [
      "本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数，在派森诺基因云做分析就是这么任性！"
    ]
  },
  {
    title: "图表丰富 交互炫酷",
    children: [
      "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由快速切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快速出图，让您的科研成果从此惊艳世界！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！",
      "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果永远在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
    ]
  },
  {
    title: "样品名修改 实时响应",
    children: [
      "本平台分析系统交互分析图中，样品名可以实时修改，让您的结果图片调整更加灵活。"
    ]
  }
];
class DiversityAnalysis extends Component {
  state = {
    visible: false, // 立即使用
    title: result[0].title, // 结果示例的第一个title
    img: result[0].img, // 结果示例的第一张图片
    analysis: null
  };

  async componentDidMount() {
    this.mivdivIndex();
  }

  componentWillUnmount() {
    clearTimeout(timer);
  }
  // 微生物多样化分析
  mivdivIndex = () => {
    handleFetchGet(api.mivdiv_index)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            analysis: {
              ...res.data
            }
          });
        } else {
          message.error("暂无数据！");
        }
      })
      .catch(err => {});
  };
  // 立即使用
  showModal = () => {
    if (!storageFn("token")) {
      message.warning("请先登录！");
      return;
    }
    this.setState(
      {
        visible: true
      },
      () => {
        history.push({
          pathname: "/analysis/diversityAnalysis/analysisSet",
          state: {
            ...this.state.analysis
          }
        });
      }
    );
  };
  // 获取案例
  getCase = () => {
    if (!storageFn("token")) {
      message.warning("请先登录！");
      return;
    }
    // this.setState(
    //   {
    //     visible: true
    //   },
    //   () => {
    //     timer = setTimeout(() => {
    //       history.push({
    //         pathname: "/analysisProcess/projectOverview",
    //         state: {
    //           project_id: "EMD201911181826Exam",
    //           sample_info_file:
    //             "data/public/sample_data/analysis_app/microDiv/demo_1/Mg201901011/MgPL201900001/1_rawdata/sampleInfo.tsv",
    //           data_source: "raw"
    //         }
    //       });
    //     }, 2000);
    //   }
    // );
    this.analysisDemo();
  };
  analysisDemo = () => {
    this.setState({
      visible: true
    });
    handleFetchGet(api.analysis_demo)
      .then(res => {
        if (res.data.code === 2000 && this.state.visible) {
          // timer = setTimeout(() => {
          history.push({
            pathname: "/analysisProcess/projectOverview",
            state: {
              type: "inner",
              project_id: res.data.project_id
            }
          });
          // }, 10000);
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取示例失败！");
      });
  };

  // 关闭
  handleCancel = e => {
    clearTimeout(timer);
    this.setState({
      visible: false
    });
  };

  // 结果示例选中当前图片
  onSelect = params => {
    let { key } = params;
    this.setState({
      title: result[key].title,
      img: result[key].img
    });
  };

  render() {
    return (
      <div className="diversity-analysis">
        <header className="da-header">
          <BreadcrumbOwn breadcrumb={breadcrumb} />
        </header>
        <section className="da-section">
          <img
            src={this.state.analysis && this.state.analysis.app_image}
            className="da-section-img"
          />
          <ul className="da-section-ul">
            <li className="das-ul-li1">
              <span className="das-ul-li1-title">
                {this.state.analysis && this.state.analysis.app_name}
              </span>
              <img
                src={require("../../image/new.png")}
                className={`das-ul-li1-new${
                  this.state.analysis &&
                  this.state.analysis.new_or_old === "new"
                    ? " inline-show"
                    : " hide"
                }`}
              />
            </li>
            <li className="das-ul-li2">
              {this.state.analysis && this.state.analysis.app_description}
            </li>
            <li className="das-ul-li3">
              <span className="das-ul-li3-time">发布时间：</span>
              <span className="das-ul-li3-txt">
                {this.state.analysis && this.state.analysis.app_createtime}
              </span>
              {/* <span className="das-ul-li3-txt">2019/8/27</span> */}
            </li>
            <li className="das-ul-li4">
              <div>
                <span className="das-ul-li4-version">最新版本：</span>
                <span className="das-ul-li4-txt">
                  {this.state.analysis && this.state.analysis.app_version}
                </span>
              </div>
              <div style={{ display: "flex" }}>
                {/* <div
                  className="das-ul-li4-btn1 linear-gradient-btn-hover"
                  onClick={() => {
                    message.warning(
                      "需要提供项目数据，详情请联系当地销售或者售后支持！"
                    );
                    // this.showModal
                  }}
                >
                  立即使用
                </div> */}
                <div
                  onClick={this.getCase}
                  className="das-ul-li4-btn1 linear-gradient-btn-hover"
                  // className="das-ul-li4-btn2"
                >
                  获取示例
                </div>
              </div>
            </li>
          </ul>
        </section>
        <footer className="da-footer">
          <Tabs defaultActiveKey="1">
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-platform" style={{ marginRight: 5 }} />
                  平台特点
                </span>
              }
              key="1"
            >
              <div className="da-footer-feature">
                {featureArr.map((item, index) => (
                  <ul className="daf-feature-ul" key={item.title}>
                    <li className="daf-feature-ul-title">
                      {index + 1}. {item.title}
                    </li>
                    {item.children.map((val, i) => (
                      <li className="daf-feature-ul-txt" key={val}>
                        {val}
                      </li>
                    ))}
                  </ul>
                ))}
                {/* <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">
                    1. 基于QIIME2 突破QIIME2
                  </li>
                  <li className="daf-feature-ul-txt">
                    本可视化系统以QIIME2为内核，完美支持目前最新最前沿的微生物组分析方法，共包含序列处理分析、物种组成分析、Alpha/Beta多样性分析、网络分析和功能预测等7大模块，数十种最前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并率先实现在线交互分析，使分析结果呈现更加形象、直观！全新的交互分析流程，给您不一样的酷炫体验！
                  </li>
                </ul>
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">2. 分组方案 任意调整</li>
                  <li className="daf-feature-ul-txt">
                    本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数，在派森诺基因云做分析就是这么任性！
                  </li>
                </ul>
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">3. 图表丰富 交互炫酷</li>
                  <li className="daf-feature-ul-txt">
                    本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由快速切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快速出图，让您的科研成果从此惊艳世界！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！
                  </li>
                  <li className="daf-feature-ul-txt">
                    此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果永远在C位；右侧的参数设置栏，让您的分析调整随心所欲！
                  </li>
                </ul>
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">
                    4. 样品名修改 实时响应
                  </li>
                  <li className="daf-feature-ul-txt">
                    本平台分析系统交互分析图中，样品名可以实时修改，让您的结果图片调整更加灵活。
                  </li>
                </ul> */}
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-analysis1" style={{ marginRight: 5 }} />
                  分析流程
                </span>
              }
              key="2"
            >
              <div className="da-footer-process">
                {/* <ul className="daf-process-ul">
                  <li>
                    <span>1)&nbsp;</span>
                    首先对高通量测序的原始下机数据根据序列质量进行初步筛查；对问题样本进行重测、补测。
                  </li>
                  <li>
                    <span>2)&nbsp; </span>
                    通过质量初筛的原始序列按照index和Barcode信息，进行文库和样本划分，并去除barcode序列。
                  </li>
                  <li>
                    <span>3)&nbsp;</span>
                    按照QIIME2
                    dada2分析流程或Vsearch软件的分析流程进行序列去噪或OTU聚类。
                  </li>
                  <li>
                    <span>4)&nbsp;</span>
                    对各样本(组)在不同物种分类学水平的具体组成进行展示，了解整体概况。
                  </li>
                  <li>
                    <span>5)&nbsp;</span>
                    根据ASV/OTU在不同样本中的分布，评估每个样本的Alpha多样性水平，并通过稀疏曲线反映测序深度是否合适。
                  </li>
                  <li>
                    <span>6)&nbsp;</span>
                    在ASV/OTU层面，计算各样本的距离矩阵，并通过多种非监督的排序、聚类手段，结合相应统计学检验方法，衡量不同样本(组)间的beta多样性差异及差异显著性。
                  </li>
                  <li>
                    <span>7)&nbsp;</span>
                    在物种分类学组成层面，通过各种非监督、监督的排序、聚类和建模手段，结合相应统计学检验方法，进一步衡量不同样本(组)间的物种丰度组成差异，并尝试寻找标志物种。
                  </li>
                  <li>
                    <span>8)&nbsp;</span>
                    根据物种在各样本中的组成分布，构建关联网络，计算拓扑指数，并尝试找出关键物种。
                  </li>
                  <li>
                    <span>9)&nbsp;</span>
                    根据16S rRNA、18S
                    rRNA和ITS基因测序结果，还可预测样本的菌群代谢功能，找出差异通路，并获得特定通路的物种组成。
                  </li>
                  <li>
                    <span>10)&nbsp;</span>
                    在以上结果的基础上，绘制具备论文发表水准的图表，并进行统计检验分析，分析结果文档可参见附录。
                  </li>
                </ul> */}
                <div className="daf-process-img">
                  <img
                    src={require("../../image/analysis-process.png")}
                    // src={require("../../image/result.png")}
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-result" style={{ marginRight: 5 }} />
                  结果示例
                </span>
              }
              key="3"
            >
              <div className="da-footer-example">
                <Menu
                  onSelect={this.onSelect}
                  defaultSelectedKeys={["0"]}
                  mode="inline"
                  className="daf-example-menu"
                >
                  {result.map((item, index) => (
                    <Menu.Item key={index}>
                      <span>{item.title}</span>
                    </Menu.Item>
                  ))}
                </Menu>
                <div className="daf-example-img">
                  <div className="daf-example-item1">{this.state.title}</div>
                  <img src={this.state.img} className="daf-example-item2" />
                </div>
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-version" style={{ marginRight: 5 }} />
                  版本记录
                </span>
              }
              key="4"
            >
              <div className="da-footer-record">
                <div className="daf-record-item1">
                  版本{this.state.analysis && this.state.analysis.app_version}
                </div>
                <div className="daf-record-item2">
                  <span>更新时间：</span>
                  <span>
                    {this.state.analysis && this.state.analysis.app_createtime}
                  </span>
                </div>
                <div className="daf-record-item3">
                  <span>更新说明：</span>
                  <span>暂无</span>
                </div>
              </div>
            </TabPane>
          </Tabs>
        </footer>
        <Modal
          title="温馨提示"
          footer={null}
          visible={this.state.visible}
          onCancel={this.handleCancel}
        >
          <p>正在生成报告，请稍后......</p>
        </Modal>
      </div>
    );
  }
}
export default DiversityAnalysis;
