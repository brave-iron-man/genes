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
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { metabolicPathwayAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class MetabolicPathwayAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadOptions: [],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: false,
      loading: false,
      database: "KEGG",
      treat: "",
      treat_list: [],
      vs_group: "",
      vs_group_arr: []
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
      treat: treat_list[0] ? treat_list[0] : "",
      database: this.state.database
    };
    this.getCompareGroup(param, true);
  }

  getCompareGroup = (param, isDidMount) => {
    handleFetchPostJson(processApi.compare_group, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          vs_group_arr: res.data.vs_list,
          vs_group: res.data.vs_list[0]
        });
        if (isDidMount) {
          let params = {
            project_id: param.project_id,
            treat: param.treat,
            database: param.database,
            vs_group: res.data.vs_list[0]
          };
          this.dataFromRequest(params);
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
    handleFetchPostJson(processApi.metabolicPathwayAnalysisApi, param).then(
      res => {
        if (res.data && res.data.code === 2000) {
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              downloadOptions: res.data.table.down_table,
              img_data: res.data.img_data,
              png_url: res.data.png_url,
              pdf_url: res.data.pdf_url ? res.data.pdf_url : "",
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
      }
    );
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

  selectChange = (value, name) => {
    this.state[name] = value;
    if (name === "treat") {
      let param = {
        project_id: this.state.project_id,
        treat: value,
        database: this.state.database
      };
      this.getCompareGroup(param);
    }
  };

  radioChange = value => {
    this.state.database = value;
    let param = {
      project_id: this.state.project_id,
      treat: this.state.treat,
      database: value
    };
    this.getCompareGroup(param);
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      treat: this.state.treat,
      database: this.state.database,
      vs_group: this.state.vs_group
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      columns,
      plainOptions,
      dataSource,
      downloadOptions,
      png_url,
      pdf_url,
      img_data,
      reSet,
      loading,
      database,
      treat,
      treat_list,
      vs_group,
      vs_group_arr
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="代谢通路差异分析"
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
                  <TableTitleComponent
                    title="metagenomeSeq分析结果列表"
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
                  <CollapseComponent
                    collapseData={metabolicPathwayAnalysis_data}
                  />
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
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="数据库"
                      radioValue={database}
                      radioList={[
                        { value: "KEGG", name: "KEGG" },
                        {
                          value: "MetaCyc",
                          name: "MetaCyc"
                        }
                      ]}
                      radioChange={this.radioChange}
                    />

                    <SelectAnalysisComponent
                      value={vs_group}
                      selectOptionsArr={vs_group_arr}
                      labelName="比较组别"
                      selectChange={value =>
                        this.selectChange(value, "vs_group")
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

export default MetabolicPathwayAnalysis;
