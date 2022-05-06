import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { perSeqQuality_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import { IconFoldComponent } from "../../common/analysisCommon/FormComponent";
import { longChapter } from "../../common/bsaComponent/BsaAnalysisComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/bsaAnalysisApi";
import Zmage from "react-zmage";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class SNPcolorBody extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      isFold: false,
      image_file: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson(api.snp_chr_distb, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let data = res.data.res;
        this.setState({
          image_file: data
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  exportFile = type => {
    window.location.href = this.state[`${type}_url`];
  };

  storageButton = () => {
    const { image_file, project_id } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: "origin",
        chapter: longChapter.SNPcolorBody
      },
      analysis_type: "bsa",
      args_info: image_file.preview,
      method: "add_img"
    };
    storageRequest(params);
  };
  render() {
    const { isFold, activeKey, image_file } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="SNP检测"
          secondTitle="SNP染色体上的分布"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-trend">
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
                <BsaRecordComponent
                  {...{
                    recordDisabled: true,
                    isDownload: true,
                    download_file: image_file
                  }}
                />
                <div className="project-overview image-chart-container">
                  <Zmage
                    src={image_file.preview + `?key=${new Date().getTime()}`}
                    style={{ width: "90%" }}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={perSeqQuality_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无设置
                  </div>
                  <div className="form-container"></div>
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
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                      disabled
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
export default SNPcolorBody;
