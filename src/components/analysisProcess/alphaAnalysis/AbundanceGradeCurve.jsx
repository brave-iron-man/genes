import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { abundanceGradeCurve_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class AbundanceGradeCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      indexType: "Chao1",
      indeterminate1: false,
      indeterminate2: false,
      checkAll1: false,
      chexkAll2: false,
      checkedList1: [],
      checkedList2: [],
      options1: ["S1", "S2", "S3", "S4", "S5", "S6", "S7"],
      options2: ["G1", "G2", "G3", "G4", "G5", "G6", "G7"],
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false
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
    handleFetchPostJson(processApi.rabundApi, param).then(res => {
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

  selectChange = value => {
    this.state.treat = value;
  };

  onCheckAllChange = (e, index) => {
    this.setState({
      ["checkedList" + index]: e.target.checked
        ? this.state["options" + index]
        : [],
      ["indeterminate" + index]: false,
      ["checkAll" + index]: e.target.checked
    });
  };

  onChange = (checkedList, index) => {
    this.setState({
      ["checkedList" + index]: checkedList,
      ["indeterminate" + index]:
        !!checkedList.length &&
        checkedList.length < this.state["options" + index].length,
      ["checkAll" + index]:
        checkedList.length === this.state["options" + index].length
    });
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };
  render() {
    const {
      indexType,
      options1,
      options2,
      checkedList1,
      indeterminate1,
      checkAll1,
      checkedList2,
      indeterminate2,
      checkAll2,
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
          firstTitle="Alpha多样性分析"
          secondTitle="丰度等级曲线"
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
                    {isImage ? (
                      <div className="image" style={{ width: "99%" }}>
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
                  <CollapseComponent collapseData={abundanceGradeCurve_data} />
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
                        onChange={this.selectChange}
                      >
                        <Option value="Chao1">Chao1</Option>
                        <Option value="Sobs">Sobs</Option>
                        <Option value="Shannon">Shannon</Option>
                        <Option value="Simpson">Simpson</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">样品间分析</span>
                      <div
                        style={{
                          display: "flex",
                          paddingLeft: "110px",
                          position: "relative",
                          top: "-20px"
                        }}
                      >
                        <Checkbox
                          indeterminate={indeterminate1}
                          onChange={e => this.onCheckAllChange(e, 1)}
                          checked={checkAll1}
                          className="checkbox-all-container1"
                        >
                          全选
                        </Checkbox>
                        <Checkbox.Group
                          options={options1}
                          value={checkedList1}
                          onChange={value => this.onChange(value, 1)}
                        />
                      </div>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">组间分析</span>
                      <div
                        style={{
                          display: "flex",
                          paddingLeft: "110px",
                          position: "relative",
                          top: "-20px"
                        }}
                      >
                        <Checkbox
                          indeterminate={indeterminate2}
                          onChange={e => this.onCheckAllChange(e, 2)}
                          checked={checkAll2}
                          className="checkbox-all-container1"
                        >
                          全选
                        </Checkbox>
                        <Checkbox.Group
                          options={options2}
                          value={checkedList2}
                          onChange={value => this.onChange(value, 2)}
                        />
                      </div>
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
export default AbundanceGradeCurve;
