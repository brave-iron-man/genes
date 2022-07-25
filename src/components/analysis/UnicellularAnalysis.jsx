import React, { Component } from "react";
import { Tabs, Modal, Menu, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import "../../style/diversityAnalysis";
const breadcrumb = ["单细胞浏览器"];
const { TabPane } = Tabs;
// 结果示例
const result = [
  {
    title: "分群图",
    img: require("./../../image/clustering.png")
  },
  {
    title: "气泡图",
    img: require("./../../image/bubble_img.png")
  }
];

const featureArr = [
  {
    title: "分群一键可视化",
    children: []
  },
  {
    title: "图形个性化展示",
    children: []
  },
  {
    title: "marker基因随心筛选",
    children: []
  },
  {
    title: "表达数据一目了然",
    children: []
  }
];
class UnicellularAnalysis extends Component {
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
    handleFetchGet("common/analysis/app_index/SC").then(res => {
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
    this.setState({
      visible: true
    });
    handleFetchGet("scb/scb_demo/")
      .then(res => {
        if (res.data.code === 2000 && this.state.visible) {
          console.log(res.data);
          // history.push({
          //   pathname: "/bsaAnalysisProcess/bsaAnalysisOverview",
          //   state: {
          //     type: "bsaAnalysis",
          //     project_id: res.data.project_id
          //   }
          // });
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
                <p className="daf-process-title">
                  测序得到的原始数据我们称之为raw reads，之后我们会根据10x
                  scRNA-Seq独特的文库结构，对reads的Barcode，UMI，插入片段部分进行拆分，之后插入片段部分将比对到参考基因组，然后统计比对到各个区域的比例，并进行表达量统计；基于表达量的结果，进行细胞聚类分析，以及marker基因的筛选鉴定等。具体分析流程见下图。
                </p>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/unicellular_img.png")}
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
          <p>正在生成系统，请稍后......</p>
        </Modal>
      </div>
    );
  }
}
export default UnicellularAnalysis;
