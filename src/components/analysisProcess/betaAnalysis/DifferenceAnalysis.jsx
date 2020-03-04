import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { differenceAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class DifferenceAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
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
      checkMethod: "anosim",
      checkMethodOptions: [
        {
          name: "anosim",
          value: "anosim"
        },
        {
          name: "permanova",
          value: "permanova"
        },
        {
          name: "permdisp",
          value: "permdisp"
        }
      ],
      sampleSelection: "",
      sampleSelectionOptions: [],
      plainOptions: [],
      columns: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      isImage: true,
      reSet: false,
      png_url: "",
      pdf_url: "",
      img_data: "",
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
      checkout: this.state.checkMethod,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.getSampleList(param, true);
  }

  getSampleList = (param, type) => {
    let sampleSelectionOptions = [];
    handleFetchPostJson(processApi.sampleList, param).then(res => {
      if (res.data && res.data.code === 2000) {
        res.data.sample_list.map(item => {
          const obj = {};
          obj["name"] = item;
          obj["value"] = item;
          sampleSelectionOptions.push(obj);
        });
        this.setState({
          sampleSelectionOptions: sampleSelectionOptions,
          sampleSelection: res.data.sample_list[0]
        });
        let param_data = {
          project_id: param.project_id,
          method: param.method,
          checkout: param.checkout,
          sample: res.data.sample_list[0],
          treat: this.state.treat
        };
        if (type) {
          this.dataFromRequest(param_data);
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.group_significanceApi, param).then(res => {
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

  selectChange = (name, value) => {
    this.setState(
      {
        [name]: value
      },
      () => {
        if (name !== "sampleSelection") {
          let param = {
            project_id: this.state.project_id,
            method: this.state.analysisMethod,
            checkout: this.state.checkMethod,
            treat: this.state.treat
          };
          this.getSampleList(param, false);
        }
      }
    );
  };

  submitClick = () => {
    let param_data = {
      project_id: this.state.project_id,
      method: this.state.analysisMethod,
      checkout: this.state.checkMethod,
      sample: this.state.sampleSelection,
      treat: this.state.treat
    };
    this.dataFromRequest(param_data);
  };

  render() {
    const {
      analysisMethodOptions,
      checkMethodOptions,
      sampleSelectionOptions,
      analysisMethod,
      checkMethod,
      sampleSelection,
      columns,
      plainOptions,
      dataSource,
      isImage,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      reSet,
      loading,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="组间差异显著性分析"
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
                    title="差异检验统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={differenceAnalysis_data} />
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
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={analysisMethod}
                      selectOptionsArr={analysisMethodOptions}
                      labelName="分析方法"
                      selectChange={value =>
                        this.selectChange("analysisMethod", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={checkMethod}
                      selectOptionsArr={checkMethodOptions}
                      labelName="检验方法"
                      selectChange={value =>
                        this.selectChange("checkMethod", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={sampleSelection}
                      selectOptionsArr={sampleSelectionOptions}
                      labelName="样本选择"
                      selectChange={value =>
                        this.selectChange("sampleSelection", value)
                      }
                      isValue={true}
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
export default DifferenceAnalysis;
