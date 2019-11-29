import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class NMDSAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      analysisMethod: "jaccard",
      analysisMethodOptions: [
        {
          name: "jaccard",
          value: "jaccard"
        },
        {
          name: "bray_curtis",
          value: "bray_curtis"
        },
        {
          name: "unweighted_unifrac",
          value: "unweighted_unifrac"
        },
        {
          name: "weighted_unifrac",
          value: "weighted_unifrac"
        }
      ],
      graphicStyle: "common",
      graphicStyleOptions: [
        {
          name: "common",
          value: "common"
        },
        {
          name: "ellipse",
          value: "ellipse"
        },
        {
          name: "hull",
          value: "hull"
        }
      ],
      collapseData: [
        {
          title: "功能简介",
          content:
            "非量度多维尺度分析(NMDS)与上述PCoA分析类似，也是通过对样本距离矩阵作降维分解，简化数据结构，从而在特定距离尺度下描述样本的分布特征。与PCoA分析不同，NMDS分析不依赖于特征根和特征向量的计算，而是通过对样本距离进行等级排序，使样本在低维空间中的排序尽可能符合彼此之间的相似距离的远近关系(而非确切的距离数值)。因此，NMDS分析不受样本距离的数值影响，仅考虑彼此之间的大小关系，对于结构复杂的数据，排序结果可能更稳定。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1。由于NMDS采用等级排序，因此可近似认为两点之间的距离越近(远)，表明两个样本中微生物群落的差异越小(大)。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
            table_notes: "无"
          }
        }
      ],
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      method: this.state.analysisMethod,
      style: this.state.graphicStyle
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.nmdsApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState(
          {
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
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

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      method: this.state.analysisMethod,
      style: this.state.graphicStyle
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      collapseData,
      analysisMethod,
      graphicStyle,
      analysisMethodOptions,
      graphicStyleOptions,
      isImage,
      img_data,
      png_url,
      pdf_url,
      reSet
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="Beta多样性分析" secondTitle="NMDS分析" />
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
                      <span className="form-content-label">分析方法</span>
                      <Select
                        value={analysisMethod}
                        onChange={value =>
                          this.selectChange("analysisMethod", value)
                        }
                      >
                        {analysisMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">图形样式</span>
                      <Select
                        value={graphicStyle}
                        onChange={value =>
                          this.selectChange("graphicStyle", value)
                        }
                      >
                        {graphicStyleOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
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
export default NMDSAnalysis;
