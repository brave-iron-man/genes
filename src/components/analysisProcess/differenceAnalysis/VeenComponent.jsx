import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { veenComponent_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-g-report-venn",
    iconActive: "icon-report-venn",
    name: "Veen"
  },
  {
    icon: "icon-g-barplot",
    iconActive: "icon-vertical-barplot",
    name: "柱形图"
  },
  {
    icon: "icon-g-flowerplot",
    iconActive: "icon-color-flowerplot",
    name: "花瓣图"
  }
];

class VeenComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      radioValue: 1,
      radioStyle: "occur",
      selected: [true, false, false],
      selectedArr: ["venn", "barplot", "flower"],
      isImage: true,
      reSet: false,
      png_url: "",
      pdf_url: "",
      img_data: "",
      radioDisabled: true,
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
      table_type: this.state.selectedArr[this.state.selected.indexOf(true)],
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.vennApi, param).then(res => {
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

  radioChange = (name, e) => {
    this.setState({
      [name]: e.target.value
    });
  };

  selectClick = index => {
    const selected = this.state.selected;
    for (let i = 0; i < selected.length; i++) {
      if (i === index) {
        selected[i] = true;
      } else {
        selected[i] = false;
      }
    }
    this.setState({
      selected: selected,
      radioDisabled: index === 1 ? false : true
    });
  };

  selectChange = value => {
    this.state.treat = value;
  };

  submitClick = () => {
    let param;
    const { selectedArr, selected } = this.state;
    if (selectedArr[selected.indexOf(true)] === "barplot") {
      param = {
        project_id: this.state.project_id,
        table_type: selectedArr[selected.indexOf(true)],
        show_type: this.state.radioStyle,
        treat: this.state.treat
      };
    } else {
      param = {
        project_id: this.state.project_id,
        table_type: selectedArr[selected.indexOf(true)],
        treat: this.state.treat
      };
    }
    this.dataFromRequest(param);
  };

  render() {
    const {
      radioValue,
      radioStyle,
      selected,
      isImage,
      png_url,
      img_data,
      pdf_url,
      radioDisabled,
      reSet,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU韦恩图"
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
                  <CollapseComponent collapseData={veenComponent_data} />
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
                    <div className="element-detail venn-select-element">
                      <span className="form-content-label">图表类型</span>
                      <SelectedIcon
                        selectClick={this.selectClick}
                        selected={selected}
                        iconSelectedArr={iconSelectedArr}
                        isImageContainer={true}
                      />
                    </div>
                    {/* <div className="element-detail">
                      <span className="form-content-label">分类水平</span>
                      <Radio.Group
                        value={radioValue}
                        onChange={e => this.radioChange("radioValue", e)}
                      >
                        <Radio value={1}>门</Radio>
                        <Radio value={2}>科</Radio>
                      </Radio.Group>
                    </div> */}
                    <div className="element-detail">
                      <span className="form-content-label radio-label1">
                        显示类型
                      </span>
                      <Radio.Group
                        value={radioStyle}
                        onChange={e => this.radioChange("radioStyle", e)}
                        className="radio-container"
                        disabled={radioDisabled}
                      >
                        <Radio value={"occur"}>ASV/OTU数量</Radio>
                        <Radio value={"abund"}>ASV/OTU丰度</Radio>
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
export default VeenComponent;
