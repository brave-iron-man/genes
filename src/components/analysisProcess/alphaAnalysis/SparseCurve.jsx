import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { sparseCurve_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class SparseCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      indexType: "Chao1",
      displayCategory: "GroupA",
      qzv_url: "",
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
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.arareApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          qzv_url: res.data.qzv_url
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  downloadMoreFile = () => {
    window.location.href = this.state.qzv_url;
  };

  selectChange = value => {
    this.state.treat = value;
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  render() {
    const { treat, treat_list } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="Alpha多样性分析" secondTitle="稀疏曲线" />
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
                  <div className="image-container">
                    <div className="no-image-container">
                      <img
                        className="no-image"
                        src={require("../../../image/no_image.png")}
                      />
                      <div className="bottom-text">暂无图片</div>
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
                  <a onClick={this.downloadMoreFile}>点击下载qzv文件</a>
                  <p style={{ marginTop: "10px" }}>
                    将该文件拖入
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href="https://view.qiime2.org/"
                    >
                      https://view.qiime2.org/
                    </a>
                    ，可实现可视化
                  </p>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sparseCurve_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={this.selectChange}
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
                  {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">指数类型</span>
                      <Select
                        defaultValue={indexType}
                        onChange={value =>
                          this.selectChange("indexType", value)
                        }
                      >
                        <Option value="Chao1">Chao1</Option>
                        <Option value="Shannon">Shannon</Option>
                        <Option value="Simpson">Simpson</Option>
                        <Option value="pielou_e">pielou_e</Option>
                        <Option value="Observed_species">
                          Observed_species
                        </Option>
                        <Option value="Faith_pd">Faith_pd</Option>
                        <Option value="Goods_coverage">Goods_coverage</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">显示类别</span>
                      <Select
                        defaultValue={displayCategory}
                        onChange={value => {
                          this.selectChange("displayCategory", value);
                        }}
                      >
                        <Option value="GroupA">GroupA</Option>
                        <Option value="GroupB">GroupB</Option>
                        <Option value="GroupC">GroupC</Option>
                        <Option value="GroupD">GroupD</Option>
                        <Option value="S1">S1</Option>
                        <Option value="S2">S2</Option>
                        <Option value="S3">S3</Option>
                        <Option value="S4">S4</Option>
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
                  </div> */}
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
export default SparseCurve;
