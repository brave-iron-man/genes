import React, { Component } from "react";
import { Tabs, Modal, Menu, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
import { direct_obj } from "./OverView";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import "../../style/diversityAnalysis";
const breadcrumb = ["非靶向代谢组分析"];

const { TabPane } = Tabs;
// 结果示例
const result = [
  {
    title: "火山图",
    img: require("./../../image/univariate.png")
  },
  {
    title: "PCA分析",
    img: require("./../../image/PCA.png")
  },
  {
    title: "PLS-DA分析",
    img: require("./../../image/PLSDA.png")
  },
  {
    title: "OPLS-DA分析",
    img: require("./../../image/OPLSDA.png")
  },
  {
    title: "差异代谢物相关性热图",
    img: require("./../../image/cor_pearson_DEM.png")
  },
  {
    title: "富集分析因子图",
    img: require("./../../image/keggEnrichment.png")
  },
  {
    title: "差异物质ROC分析",
    img: require("./../../image/ROC.png")
  },
  {
    title: "差异物质机器学习分析",
    img: require("./../../image/ML.png")
  }
];

const featureArr = [
  {
    title: "分组方案 任意调整",
    children: [
      "本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数。"
    ]
  },
  {
    title: "图表丰富 交互炫酷",
    children: [
      "单变量统计分析、多元统计分析随心切换。多种分析结果可呈现沉浸式交互体验，乐在其中！"
    ]
  },
  {
    title: "补充分析 无需等待",
    children: [
      "推出多种分析参数和图表调整功能，即时点击、即刻响应。所想所得，无需等待！"
    ]
  },
  {
    title: "高级分析 自由掌握",
    children: ["本平台分析系统新增ROC分析、机器学习分析等高级分析内容。"]
  }
];
class Untargeted extends Component {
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
    handleFetchGet("index/untargeted/untargeted_index").then(res => {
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

  // 获取示例接口
  analysisDemo = () => {
    this.setState({
      visible: true
    });
    handleFetchGet("index/untargeted/untargeted_demo")
      .then(res => {
        if (res.data.code === 2000 && this.state.visible) {
          sessionStorage.removeItem("record_list");
          if (res.data.get_demo) {
            this.setState({
              visible: false
            });
            window.open(
              `${direct_obj.MI.url}?project_id=${res.data.project_id}&type=${direct_obj.MI.type}`,
              "_blank"
            );
          } else {
            this.timeOut = setTimeout(() => {
              this.setState({
                visible: false
              });
              window.open(
                `${direct_obj.MI.url}?project_id=${res.data.project_id}&type=${direct_obj.MI.type}`,
                "_blank"
              );
            }, 20000);
          }
        } else {
          message.error(res.data.message);
        }
      })
      .catch(() => {
        message.error("获取示例失败！");
      });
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

  componentWillUnmount() {
    clearTimeout(this.timeOut);
  }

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
                <p className="daf-process-title" style={{ marginBottom: 15 }}>
                  本项目是高分辨非靶向代谢组学分析项目，采用超高效液相色谱-串联飞行时间质谱联用
                  仪或者串联
                  Orbitrap质谱联用仪进行检测样本中的代谢物,通过与本地数据库中代谢物的保留时间、分子质量、二级碎裂谱图、碰撞能等信息进行匹配，对生物样本中的代谢物进行结构鉴定，并对鉴定结果进行严格的人工二次核对、确认。分析流程图如下：
                </p>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/analysis_flow.png")}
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
export default Untargeted;
