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
    title: "分类学注释结果统计图",
    img: require("./../../image/analysis_statistics.png")
  },
  {
    title: "OTU 韦恩图",
    img: require("./../../image/analysis_venn.png")
  },
  {
    title: "NMDS二维排序图",
    img: require("./../../image/analysis_sort.png")
  },
  {
    title: "物种组成热图",
    img: require("./../../image/analysis_heatmap.png")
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
                <div
                  className="das-ul-li4-btn1 linear-gradient-btn-hover"
                  onClick={() => {
                    message.warning("分析功能暂未开放，敬请期待!");
                    // this.showModal
                  }}
                >
                  立即使用
                </div>
                <div onClick={this.getCase} className="das-ul-li4-btn2">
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
                <ul className="daf-process-ul">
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
                </ul>
                <div className="daf-process-img">
                  <img
                    src={require("../../image/result.png")}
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
