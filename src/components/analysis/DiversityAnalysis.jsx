import React, { Component } from "react";
import { Tabs, Modal, Menu } from "antd";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
import "../../style/diversityAnalysis";
const breadcrumb = ["微生物基因组分析", "微生物多样化分析"];
const { TabPane } = Tabs;
class DiversityAnalysis extends Component {
  state = {
    visible: false
  };

  // 立即使用
  showModal = () => {
    this.setState(
      {
        visible: true
      },
      () => {
        history.push("/analysis/microbiologicalAnalysis/AnalysisSet");
      }
    );
  };

  // 获取案例
  getCase = () => {
    history.push("/analysisProcess/projectOverview");
  };

  // 关闭
  handleCancel = e => {
    this.setState({
      visible: false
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
            src={require("../../image/result_test.png")}
            className="da-section-img"
          />
          <ul className="da-section-ul">
            <li className="das-ul-li1">
              <span className="das-ul-li1-title">微生物多样性平台</span>
              <img
                src={require("../../image/new.png")}
                className="das-ul-li1-new"
              />
            </li>
            <li className="das-ul-li2">
              对样品中的微生物群落进行整体研究，分析微生物群落的多样性和分布规律……
            </li>
            <li className="das-ul-li3">
              <span className="das-ul-li3-time">发布时间：</span>
              <span className="das-ul-li3-txt">待发布</span>
              {/* <span className="das-ul-li3-txt">2019/8/27</span> */}
            </li>
            <li className="das-ul-li4">
              <div>
                <span className="das-ul-li4-version">最新版本：</span>
                <span className="das-ul-li4-txt">1.0</span>
              </div>
              <div style={{ display: "flex" }}>
                <div
                  className="das-ul-li4-btn1 linear-gradient-btn-hover"
                  // onClick={this.showModal}
                >
                  立即使用
                </div>
                <div
                  // onClick={this.getCase}
                  className="das-ul-li4-btn2"
                >
                  获取示例
                </div>
              </div>
            </li>
          </ul>
        </section>
        <footer className="da-footer">
          <Tabs defaultActiveKey="1">
            <TabPane tab="平台特点" key="1">
              <div className="da-footer-feature">
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">1. 分析流程全面完整</li>
                  <li className="daf-feature-ul-txt">
                    数据类型：支持单个或多个样本分组数据；支持原始数据及各个步骤的中间结果
                  </li>
                  <li className="daf-feature-ul-txt">
                    数据分析：包含OTU筛选,
                    组成分析，alpha/beta多样性等多个完整的分析流程。
                  </li>
                </ul>
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">2. 数据展示形式多样</li>
                  <li className="daf-feature-ul-txt">
                    包含散点图、条形图、饼图、折线图、韦恩图、箱线图、热图、聚类图、网络图等多种图表种类;图形结果支持多种格式导出。
                  </li>
                </ul>
                <ul className="daf-feature-ul">
                  <li className="daf-feature-ul-title">3. 分析调整自由灵活</li>
                  <li className="daf-feature-ul-txt">
                    分析数据和内容可自由选择；
                  </li>
                  <li className="daf-feature-ul-txt">
                    图表样式可个性化交互调整；
                  </li>
                  <li className="daf-feature-ul-txt">
                    报告模块灵活选择进行导出。
                  </li>
                </ul>
              </div>
            </TabPane>
            <TabPane tab="分析流程" key="2">
              <div className="da-footer-process">
                <ul className="daf-process-ul">
                  <li>
                    <span>1) </span>
                    首先对高通量测序的原始下机数据根据序列质量进行初步筛查；对问题样本进行重测、补测。
                  </li>
                </ul>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/result.png")}
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            </TabPane>
            <TabPane tab="结果示例" key="3">
              <div className="da-footer-example">
                <Menu
                  defaultSelectedKeys={["1"]}
                  defaultOpenKeys={["sub1"]}
                  mode="inline"
                  inlineCollapsed={this.state.collapsed}
                  className="daf-example-menu"
                >
                  <Menu.Item key="1">
                    <span>Option 1</span>
                  </Menu.Item>
                  <Menu.Item key="2">
                    <span>Option 2</span>
                  </Menu.Item>
                  <Menu.Item key="3">
                    <span>Option 3</span>
                  </Menu.Item>
                </Menu>
              </div>
            </TabPane>
            <TabPane tab="版本记录" key="4">
              <div className="da-footer-record">
                <div className="daf-record-item1">版本V1</div>
                <div className="daf-record-item2">
                  <span>更新时间：</span>
                  <span>待发布</span>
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
