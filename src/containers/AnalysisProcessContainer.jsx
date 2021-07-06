import React, { Component } from "react";
// import { Modal, Tree } from "antd";
import $ from "jquery";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import AnalysisProcessRouter from "../routers/AnalysisProcessRouter";
import { AnalysisProcessRoutes } from "../utils/routes-config.js";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { modifyModal } from "../redux/actions/modifyModal";
import { storageParam } from "../redux/actions/storageParams";
import ListenTaskComponent from "./../components/common/ListenTaskComponent";
// import { history } from "../App";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";
import "../style/goEnrichmentPlot";

// const { TreeNode } = Tree;

class AnalysisProcessContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      // checkedKeys: [],
      // defaultExpandedKeys: ["all"]
    };
  }

  componentDidMount() {
    // if (this.props.location.state) {
    //   this.props.storageParamAction(this.props.location.state);
    // }
    const hiddenProperty =
      "hidden" in document
        ? "hidden"
        : "webkitHidden" in document
        ? "webkitHidden"
        : "mozHidden" in document
        ? "mozHidden"
        : null;
    const visibilityChangeEvent = hiddenProperty.replace(
      /hidden/i,
      "visibilitychange"
    );
    const onVisibilityChange = () => {
      if (!document[hiddenProperty]) {
        localStorage.setItem("documentHidden", false);
      }
    };
    document.addEventListener(visibilityChangeEvent, onVisibilityChange);
  }

  // handleOk = () => {
  //   this.props.modifyModalAction(false);
  //   history.push("/printPreview");
  // };

  // handleCancel = () => {
  //   this.props.modifyModalAction(false);
  // };

  // renderTreeNodes = data => {
  //   return data.map(item => {
  //     if (item.children) {
  //       return (
  //         <TreeNode title={item.title} key={item.key} dataRef={item}>
  //           {this.renderTreeNodes(item.children)}
  //         </TreeNode>
  //       );
  //     }
  //     return <TreeNode key={item.key} {...item} />;
  //   });
  // };

  // onCheck = checkedKeys => {
  //   this.setState({ checkedKeys });
  // };

  render() {
    // const treeData = [
    //   {
    //     title: "全部",
    //     key: "all",
    //     children: [
    //       {
    //         title: "1. 项目整体流程概况",
    //         key: "I",
    //         children: [
    //           {
    //             title: "1.1 项目信息",
    //             key: "I-1"
    //           },
    //           {
    //             title: "1.2 分析流程",
    //             key: "I-2"
    //           }
    //         ]
    //       },
    //       {
    //         title: "2. 项目分析结果",
    //         key: "II",
    //         children: [
    //           {
    //             title: "2.1 序列处理分析",
    //             key: "II-1",
    //             children: [
    //               {
    //                 title: "2.1.1 序列去噪或聚类",
    //                 key: "II-1-1"
    //               },
    //               {
    //                 title: "2.1.2 物种分类学注释",
    //                 key: "II-1-2"
    //               },
    //               {
    //                 title: "2.1.3 构建系统发育树",
    //                 key: "II-1-3"
    //               },
    //               {
    //                 title: "2.1.4 ASV/OTU表抽平",
    //                 key: "II-1-4"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.2 物种组成分析",
    //             key: "II-2",
    //             children: [
    //               {
    //                 title: "2.2.1 分类单元数统计",
    //                 key: "II-2-1"
    //               },
    //               {
    //                 title: "2.2.2 分类学组成分析",
    //                 key: "II-2-2"
    //               },
    //               {
    //                 title: "2.2.3 分类等级数图",
    //                 key: "II-2-3"
    //               },
    //               {
    //                 title: "2.2.4 PhyloTree进化树图",
    //                 key: "II-2-4"
    //               },
    //               {
    //                 title: "2.2.5 Krona物种组成图",
    //                 key: "II-2-5"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.3 Alpha多样性分析",
    //             key: "II-3",
    //             children: [
    //               {
    //                 title: "2.3.1 Alpha多样性指数",
    //                 key: "II-3-1"
    //               },
    //               {
    //                 title: "2.3.2 稀疏曲线",
    //                 key: "II-3-2"
    //               },
    //               {
    //                 title: "2.3.3 物种累积曲线",
    //                 key: "II-3-3"
    //               },
    //               {
    //                 title: "2.3.4 丰度等级曲线",
    //                 key: "II-3-4"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.4 Beta多样性分析",
    //             key: "II-4",
    //             children: [
    //               {
    //                 title: "2.4.1 距离矩阵与PCoA分析",
    //                 key: "II-4-1"
    //               },
    //               {
    //                 title: "2.4.2 NMDS分析",
    //                 key: "II-4-2"
    //               },
    //               {
    //                 title: "2.4.3 UPGMA聚类分析",
    //                 key: "II-4-3"
    //               },
    //               {
    //                 title: "2.4.4 组间差异显著性分析",
    //                 key: "II-4-4"
    //               },
    //               {
    //                 title: "2.4.5 Adonis差异分析",
    //                 key: "II-4-5"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.5 物种差异与标志物种分析",
    //             key: "II-5",
    //             children: [
    //               {
    //                 title: "2.5.1 ASV/OTU韦恩图",
    //                 key: "II-5-1"
    //               },
    //               {
    //                 title: "2.5.2 物种组成热图",
    //                 key: "II-5-2"
    //               },
    //               {
    //                 title: "2.5.3 PCA分析",
    //                 key: "II-5-3"
    //               },
    //               {
    //                 title: "2.5.4 MetagenomeSeq分析",
    //                 key: "II-5-4"
    //               },
    //               {
    //                 title: "2.5.5 LEfSe分析",
    //                 key: "II-5-5"
    //               },
    //               {
    //                 title: "2.5.6 OPLS-DA分析",
    //                 key: "II-5-6"
    //               },
    //               {
    //                 title: "2.5.7 随机森林分析",
    //                 key: "II-5-7"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.6 关联网络分析",
    //             key: "II-6",
    //             children: [
    //               {
    //                 title: "2.6.1 关联网络的构建",
    //                 key: "II-6-1"
    //               },
    //               {
    //                 title: "2.6.2 拓扑指数与hubs物种",
    //                 key: "II-6-2"
    //               },
    //               {
    //                 title: "2.6.3 优势物种子网络展示",
    //                 key: "II-6-3"
    //               }
    //             ]
    //           },
    //           {
    //             title: "2.7 功能潜能预测",
    //             key: "II-7",
    //             children: [
    //               {
    //                 title: "2.7.1 PICRUSt2分析",
    //                 key: "II-7-1"
    //               },
    //               {
    //                 title: "2.7.2 功能单元PCoA分析",
    //                 key: "II-7-2"
    //               },
    //               {
    //                 title: "2.7.3 代谢通路统计",
    //                 key: "II-7-3"
    //               },
    //               {
    //                 title: "2.7.4 代谢通路差异分析",
    //                 key: "II-7-4"
    //               },
    //               {
    //                 title: "2.7.5 差异通路的物种组成",
    //                 key: "II-7-5"
    //               }
    //             ]
    //           }
    //         ]
    //       }
    //     ]
    //   }
    // ];

    return (
      <div className="backend-container analysisProcess-container">
        {/* <Modal
          title="选择目录"
          visible={this.props.visible}
          onOk={this.handleOk}
          onCancel={this.handleCancel}
          okText="生成报告"
          cancelText="取消"
          width={700}
        >
          <div className="tree-node-container">
            <Tree
              checkable
              onCheck={this.onCheck}
              checkedKeys={this.state.checkedKeys}
              defaultExpandedKeys={this.state.defaultExpandedKeys}
            >
              {this.renderTreeNodes(treeData)}
            </Tree>
          </div>
        </Modal> */}
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav isShow={true} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={AnalysisProcessRoutes}
            navType="analysisProcess"
          />
        </div>
        {/* 中间内容 */}
        <div
          className="backend-center analysis-process-container"
          style={{ background: "rgba(245, 245, 245, 1" }}
        >
          <div
            style={{
              position: "fixed",
              right: 195,
              top: 108,
              // height: "calc(100% - 108px)",
              zIndex: 9
            }}
          >
            {/* <ListenTaskComponent type="diversity" /> */}
          </div>
          <AnalysisProcessRouter />
        </div>
        <LeftFloatBox
          qrcode={true}
          telphone={true}
          backTop={true}
          boxStyle={{ right: 20, bottom: 50 }}
          feedbackStyle={{
            width: 40,
            height: 40
          }}
          subFeedbackStyle={{ fontSize: 24 }}
          fdTooltipStyle={{
            right: 44
          }}
        />
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    visible: state.modifyData.modify_data
  };
};

const mapDispatchToProps = dispatch => {
  return {
    modifyModalAction: bindActionCreators(modifyModal, dispatch)
  };
};
// const mapStateToProps = state => {
//   return {
//     param_data: state.paramData.param_data
//   };
// };

// const mapDispatchToProps = dispatch => {
//   return {
//     storageParamAction: bindActionCreators(storageParam, dispatch)
//   };
// };

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(AnalysisProcessContainer);
