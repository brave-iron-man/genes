import React, { Component } from "react";
import { Tabs, Icon, Collapse } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { saturation_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import AnalysisRecordComponentNot from "../../common/AnalysisRecordComponentNot";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import Zmage from "react-zmage";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "3_mapQC/3.2_saturation";
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  }
];

class SaturationComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      selectArr: [],
      selectValue: "",
      img_data: "",
      pdf_downlink: "",
      png_downlink: "",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      plot_data: []
    };
  }

  componentDidMount() {
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson("trans/saturation/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        const plot_data = res.data.res;
        let selectArr = [];
        if (plot_data) {
          plot_data.forEach(item => {
            selectArr.push(item.sample);
          });
        }
        this.setState({
          selectArr: selectArr,
          selectValue: selectArr[0],
          pdf_downlink: plot_data[0].pdf_downlink,
          png_downlink: plot_data[0].png_downlink,
          img_data: plot_data[0].png_preview,
          plot_data: plot_data
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  groupSelectMethod = value => {
    const plot_data = this.state.plot_data;
    let png_downlink = "",
      pdf_downlink = "",
      png_preview = "";
    plot_data.forEach(item => {
      if (item.sample === value) {
        png_downlink = item.png_downlink;
        pdf_downlink = item.pdf_downlink;
        png_preview = item.png_preview;
      }
    });
    this.setState({
      png_downlink: png_downlink,
      pdf_downlink: pdf_downlink,
      img_data: png_preview,
      selectValue: value
    });
  };

  exportFile = type => {
    if (type === "png") {
      window.location.href = this.state.png_downlink;
    } else {
      window.location.href = this.state.pdf_downlink;
    }
  };

  storageButton = () => {
    const { project_id, img_data } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        // record_id: "origin",
        record_id: this.state.selectValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  render() {
    const { selectArr, selectValue, img_data } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="比对结果质控"
          secondTitle="饱和度分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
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
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponentNot
                    {...{
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      selectValue: selectValue,
                      groupSelectMethod: this.groupSelectMethod,
                      selectArr: selectArr
                    }}
                  />
                </div>
                <div className="project-overview image-chart-container">
                  <Zmage
                    src={img_data + `?key=${new Date().getTime()}`}
                    style={{ width: "90%" }}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={saturation_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div style={{ color: "#ccc", textAlign: "center" }}>
                  暂无设置
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    // onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                  </Collapse>
                </div>
                {/* <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  {drawing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 更新中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default SaturationComponent;
