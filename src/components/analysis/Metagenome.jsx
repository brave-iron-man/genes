import React, { Component } from "react";
import { Tabs, Modal, Menu, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
// import api from "../../fetch/bsaAnalysisApi";
import { direct_obj } from "./OverView";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import "../../style/diversityAnalysis";
const breadcrumb = ["微生物宏基因组分析"];
const { TabPane } = Tabs;
// 结果示例
const result = [
  {
    title: "SNP碱基偏好性分布图",
    img: require("./../../image/snp_image.png")
  },
  {
    title: "SNP在染色体上的分布图",
    img: require("./../../image/snpColorBody_image.png")
  },
  {
    title: "SNP碱基突变频谱图",
    img: require("./../../image/snp_image2.png")
  },
  {
    title: "SNPindex定位结果染色体分布图",
    img: require("./../../image/snpIndex_image.png")
  },
  {
    title: "SNPindex定位结果Circos图",
    img: require("./../../image/circos_image.png")
  },
  {
    title: "ED值法定位结果图",
    img: require("./../../image/ed_image.png")
  },
  {
    title: "GPS法定位结果图",
    img: require("./../../image/gps_image2.png")
  },
  {
    title: "Mutmap SNPindex定位结果图",
    img: require("./../../image/mutmap_image.png")
  }
];

const featureArr = [
  {
    title: "内容全面，分析方法多，阈值线任意调整",
    children: [
      "BSA云平台可视化系统主要包括九个模块：测序数据整理与质控、比对分析、SNP检测、Indel检测、SNP-index分析、ED分析、GPS分析、Mutmap分析以及自定义候选区域分析。全面覆盖了BSA生信分析内容。",
      "每一个项目采用4种分析方法（分别是QTL-seq分析即SNPindex分析法、ED值分析、GPS（Graded Pool-seq）分析、Mutmap分析）。每一种分析方法灵活设置分析参数，比如深度参数，不同分析方法的定位结果的阈值线也可以根据需要进行任意调整，在派森诺基因云做分析就是这么任性！",
      "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
    ]
  },
  {
    title: "一键组合取多种分析方法定位结果的交集，候选区域尽情自定义",
    children: [
      "不同分析方法有不同的定位区间，为了缩小定位区间找到更加精确的结果，需要对不同分析方法的定位结果取交集，所以该可视化系统中专门开发了”候选区域分析”章节，一键选择随意组合不同分析方法取定位结果的交集。该系统也支持用户自定义候选区间，进而对自定义候选区域进行基因注释、引物设计、序列提取等操作。"
    ]
  },
  {
    title: "图表丰富 交互炫酷",
    children: [
      "本可视化系统包含条形图、散点图、饼状图、Circos圈图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！"
    ]
  }
];
class Metagenome extends Component {
  state = {
    visible: false, // 立即使用
    title: result[0].title, // 结果示例的第一个title
    img: result[0].img, // 结果示例的第一张图片
    analysis: null
  };

  async componentDidMount() {
    this.transIndex();
  }

  transIndex = () => {
    handleFetchGet("common/analysis/app_index/MG").then(res => {
      if (res.data.code === 2000) {
        this.setState({
          analysis: {
            ...res.data
          }
        });
      } else {
        message.error("暂无数据！");
      }
    });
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
    this.analysisDemo();
  };

  // 获取转录组示例接口
  analysisDemo = () => {
    // this.setState({
    //   visible: true
    // });
    // handleFetchGet(api.bsa_demo)
    //   .then(res => {
    //     if (res.data.code === 2000 && this.state.visible) {
    //
    window.open(`${direct_obj.MG.url}`, "_blank");
    // history.push({
    //         pathname: direct_obj.BS.url,
    //         state: {
    //           type: direct_obj.BS.type,
    //           project_id: res.data.project_id
    //         }
    //       });
    //     } else {
    //       message.error(res.data.message);
    //     }
    //   })
    //   .catch(() => {
    //     message.error("获取示例失败！");
    //   });
  };

  // 关闭
  handleCancel = () => {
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
            </li>
            <li className="das-ul-li4">
              <div>
                <span className="das-ul-li4-version">最新版本：</span>
                <span className="das-ul-li4-txt">
                  {this.state.analysis && this.state.analysis.app_version}
                </span>
              </div>
              <div style={{ display: "flex" }}>
                <div
                  onClick={this.getCase}
                  className="das-ul-li4-btn1 linear-gradient-btn-hover"
                >
                  获取示例
                </div>
              </div>
            </li>
          </ul>
        </section>
        {/* <footer className="da-footer">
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
                <p className="daf-process-title">
                  首先对高通量测序的原始下机数据根据序列质量进行初步评估与过滤，获得高质量数据。将高质量数据比对到参考基因组，统计比对信息。鉴定变异位点，统计变异的信息，绘制具备论文发表水准的变异位点分布图，全方位、客观地呈现以上分析结果。对变异的信息做注释，并以图表的形式展示相应的注释结果。定位控制性状的候选区间，对候选位点做注释，对相应的候选基因做GO、KEGG注释。并在候选区间内开发分子标记，设计引物。
                </p>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/bsaPrint_img.png")}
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
        </footer> */}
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
export default Metagenome;
