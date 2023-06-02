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
    title: "QC样本的质谱峰图比对",
    img: require("./../../image/TaxFuncCircos.png")
  },
  {
    title: "总体样本PCA统计分析",
    img: require("./../../image/taxFuncDiffStat.png")
  },
  {
    title: "总体代谢产物层次聚类树",
    img: require("./../../image/taxRF.png")
  },
  {
    title: "单变量统计分析",
    img: require("./../../image/visualizeNet.jpg")
  },
  {
    title: "同表达量分析的相关性分析",
    img: require("./../../image/taxContribution.png")
  }
];

const featureArr = [
  {
    title: "分析流程全面完整",
    children: ["111"]
  },
  {
    title: "数据展示形式多样",
    children: ["222"]
  },
  {
    title: "分析调整自由灵活",
    children: ["hhh"]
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
              {/* <div className="da-footer-feature">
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
              </div> */}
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
              {/* <div className="da-footer-process">
                <p className="daf-process-title"></p>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/metageonme-process.png")}
                    style={{ width: "60%" }}
                  />
                </div>
              </div> */}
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
              {/* <div className="da-footer-example">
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
              </div> */}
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
              {/* <div className="da-footer-record">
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
              </div> */}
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
