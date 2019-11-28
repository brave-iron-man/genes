import React, { Component } from "react";
import { Tabs, Icon, Radio, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class GraPhlAn extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      differenceAnalysis: "_willcoxon",
      collapseData: [
        {
          title: "功能简介",
          content:
            "使用GraPhlAn工具(Asnicar et al., 2015)，展示样本总体中的各ASV/OTU在进化树中的位置，同时以不同颜色区分各分类单元，并通过热图和柱状图等反映它们的分布与丰度信息。默认只画出所有样本中相对丰度在0.01%以上的ASV/OTU"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "该图的中间圆形区域是该Treat下所有ASV/OTU代表序列的进化树，前10个门以不同颜色圆点指示；内环为热图，展示了每个ASV/OTU在样本中的分布情况，其相对丰度从高到低对应颜色从红到绿；其后几个环指示了各个ASV/OTU对应的相对丰度最高的组，而最后一个环颜色的有无则指示了ASV/OTU的丰度在该组(丰度最高)样本与其余样本之间差异的显著与否(使用wilcoxon秩和检验，取FDR校正的p值<0.05为显著)；外圈为丰度柱状图，柱子长度单位为log2(CPM/n)(CPM: copy per million；n：sample number)。FDR校正即为“BH”多重检验校正。",
            table_notes: "无"
          }
        }
      ],
      img_data: "",
      png_url: "",
      pdf_url: "",
      isImage: true,
      reSet: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;

    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      difference: this.state.differenceAnalysis
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.graphlanApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState(
          {
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            reSet: true
          },
          () => {
            this.state.reSet = false;
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  radioChange = e => {
    this.setState({
      differenceAnalysis: e.target.value
    });
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      difference: this.state.differenceAnalysis
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      collapseData,
      differenceAnalysis,
      isImage,
      png_url,
      pdf_url,
      img_data,
      reSet
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="GraPhlAn进化树图"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    结果统计图
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview">
                  {img_data !== "" && (
                    <DownloadComponent
                      png_url={png_url}
                      pdf_url={pdf_url}
                      reSet={reSet}
                    />
                  )}
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <Zmage src={img_data} />
                      </div>
                    ) : (
                      <div>
                        <img
                          className="no-image"
                          src={require("../../../image/no_image.png")}
                        />
                        <div className="bottom-text">暂无图片</div>
                      </div>
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    结果统计表
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <div className="no-table">
                    <img src={require("../../../image/no_data.png")} />
                    <div className="bottom-text">暂无表格数据</div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">差异分析</span>
                      <Radio.Group
                        value={differenceAnalysis}
                        onChange={this.radioChange}
                      >
                        <Radio value={"_willcoxon"}>是</Radio>
                        <Radio value={""}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="图表设置"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Z轴设置"
                      key="4"
                      style={customPanelStyle}
                    ></Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default GraPhlAn;
