import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { heatMapComponent_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class HeatMapComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      clusteringMethod: "taxa",
      clusteringType: "",
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: false,
      treat: "",
      treat_list: []
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id,
      data_type: this.state.clusteringType,
      cluster: this.state.clusteringMethod,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.heatmapApi, param).then(res => {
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
        this.setState({
          img_data: "",
          png_url: "",
          pdf_url: ""
        });
        message.error(res.data.message);
      }
    });
  };

  selectChange = (name, value) => {
    this.state[name] = value;
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      data_type: this.state.clusteringType,
      cluster: this.state.clusteringMethod,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      clusteringType,
      clusteringMethod,
      isImage,
      png_url,
      pdf_url,
      img_data,
      reSet,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="物种组成热图"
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
                      <div className="no-image-container">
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
                  <CollapseComponent collapseData={heatMapComponent_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange("treat", value)}
                    />

                    <SelectAnalysisComponent
                      value={clusteringType}
                      selectOptionsArr={[
                        { value: "", name: "样品数据" },
                        { value: "_g", name: "组数据" }
                      ]}
                      labelName="数据类型"
                      selectChange={value =>
                        this.selectChange("clusteringType", value)
                      }
                    />

                    <SelectAnalysisComponent
                      value={clusteringMethod}
                      selectOptionsArr={[
                        { value: "taxa", name: "行聚类" },
                        { value: "both", name: "行列聚类" }
                      ]}
                      labelName="聚类方式"
                      selectChange={value =>
                        this.selectChange("clusteringMethod", value)
                      }
                    />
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
export default HeatMapComponent;
