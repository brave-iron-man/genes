import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Radio } from "antd";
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
import { metabolicPathway_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class MetabolicPathway extends Component {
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
      treat: "",
      treat_list: [],
      database: "KEGG",
      plot_type: "occur"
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
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.metabolicPathwayApi, param).then(res => {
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

  radioChange = (value, name) => {
    this.state[name] = value;
  };

  selectChange = value => {
    this.state.treat = value;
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
      columns,
      plainOptions,
      dataSource,
      downloadOptions,
      png_url,
      pdf_url,
      img_data,
      reSet,
      loading,
      treat,
      treat_list,
      database,
      plot_type
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="代谢通路统计" />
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
                    title="结果统计表"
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
                  <CollapseComponent collapseData={metabolicPathway_data} />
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
                      radioChange={value => this.radioChange(value, "database")}
                    />

                    <div className="element-detail">
                      <span
                        className="form-content-label radio-label"
                        style={{ top: "-20px" }}
                      >
                        图表类型
                      </span>
                      <Radio.Group
                        defaultValue={plot_type}
                        onChange={e =>
                          this.radioChange(e.target.value, "plot_type")
                        }
                        className="radio-container"
                      >
                        <Radio value={"occur"}>数量统计图</Radio>
                        <Radio value={"abund"}>丰度统计图</Radio>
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

export default MetabolicPathway;
