import React, { Component } from "react";
import { Tabs, Modal, Menu, message } from "antd";
import { IconFont } from "../common/IconFontComponent";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import { direct_obj } from "./OverView";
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
      "本可视化系统以QIIME2为内核，支持目前前沿的微生物组分析方法，共包含序列处理分析、物种组成分析、Alpha/Beta多样性分析、网络分析和功能预测等7大模块，数十种前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并实现在线交互分析，使分析结果呈现更形象、直观！QIIME2交互分析流程，给您不一样的酷炫体验！"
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
      "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！",
      "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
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
    this.analysisDemo();
  };
  analysisDemo = () => {
    this.setState({
      visible: true
    });
    handleFetchGet(api.analysis_demo)
      .then(res => {
        if (res.data.code === 2000 && this.state.visible) {
          history.push({
            pathname: direct_obj.MD.url,
            state: {
              type: direct_obj.MD.type,
              project_id: res.data.project_id
            }
          });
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
                <div className="daf-process-img">
                  <img
                    src={require("../../image/analysis-process.png")}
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
