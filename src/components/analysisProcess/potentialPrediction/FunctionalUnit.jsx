import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { functionalUnit_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class FunctionalUnit extends Component {
  constructor(props) {
    super(props);
    this.state = {
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: "",
      treat: "",
      treat_list: [],
      database: "EC",
      plot_type: "common"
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
      plot_type: this.state.plot_type,
      database: this.state.database,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.functionalUnit, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState(
          {
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url ? res.data.pdf_url : "",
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

  radioChange = value => {
    this.state.database = value;
  };

  selectChange = (value, name) => {
    this.state[name] = value;
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      plot_type: this.state.plot_type,
      treat: this.state.treat,
      database: this.state.database
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      png_url,
      pdf_url,
      img_data,
      reSet,
      treat,
      treat_list,
      database,
      plot_type
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="功能单元PCoA分析"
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
                    图(Figures)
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
                    <div className="image">
                      <Zmage src={img_data} />
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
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
                  <CollapseComponent collapseData={functionalUnit_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange(value, "treat")}
                    />

                    <SelectAnalysisComponent
                      value={plot_type}
                      selectOptionsArr={[
                        { value: "common", name: "common" },
                        { value: "ellipse", name: "ellipse" },
                        { value: "hull", name: "hull" }
                      ]}
                      labelName="图形样式"
                      selectChange={value =>
                        this.selectChange(value, "plot_type")
                      }
                    />

                    <RadioAnalysisComponent
                      labelName="数据库"
                      radioValue={database}
                      radioList={[
                        { value: "EC", name: "EC" },
                        {
                          value: "KO",
                          name: "KO"
                        }
                      ]}
                      radioChange={this.radioChange}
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
                      header="X轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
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

export default FunctionalUnit;
