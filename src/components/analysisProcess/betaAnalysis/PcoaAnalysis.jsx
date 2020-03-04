import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import Zmage from "react-zmage";
import { pcoaAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class PcoaAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      qzv_down_url: "",
      analysisMethod: "jaccard",
      downloadOptions: [],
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
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      reSet: false,
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      loading: false,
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
      method: this.state.analysisMethod,
      style: this.state.graphicStyle,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.bdivApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            qzv_down_url: res.data.qzv_data.down_url,
            reSet: true,
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  selectChange = (name, value) => {
    this.state[name] = value;
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      method: this.state.analysisMethod,
      style: this.state.graphicStyle,
      treat: this.state.treat
    };
    this.dataFromRequest(param, this.state.defaultCurrent, this.state.pageSize);
  };

  downloadMoreFile = () => {
    window.location.href = this.state.qzv_down_url;
  };

  render() {
    const {
      analysisMethodOptions,
      graphicStyleOptions,
      analysisMethod,
      graphicStyle,
      plainOptions,
      dataSource,
      columns,
      reSet,
      isImage,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      loading,
      treat,
      treat_list
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="距离矩阵与PCoA分析"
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
                  <TableTitleComponent
                    title="距离矩阵表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    downloadOptions={downloadOptions}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div style={{ position: "relative", top: "-100px" }}>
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
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={pcoaAnalysis_data} />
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
                      value={analysisMethod}
                      selectOptionsArr={analysisMethodOptions}
                      labelName="分析方法"
                      selectChange={value =>
                        this.selectChange("analysisMethod", value)
                      }
                    />

                    <SelectAnalysisComponent
                      value={graphicStyle}
                      selectOptionsArr={graphicStyleOptions}
                      labelName="图形样式"
                      selectChange={value =>
                        this.selectChange("graphicStyle", value)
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
export default PcoaAnalysis;
