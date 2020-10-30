import React, { Component } from "react";
import HeaderComponent from "../common/analysisCommon/HeaderComponent";
import { Tabs, Table, message, Icon } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageParam } from "../../redux/actions/storageParams";
import TableComponent from "../common/analysisCommon/TableComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  formatDate,
  debounce
} from "../../utils/tableMethods";
import store from "../../redux/config/Store";
import processApi from "../../fetch/processApi";
import api from "../../fetch/manageApi";
import fetchApi from "../../fetch/fetch";
import { handleFetchPostJson } from "../../request/request";
const { TabPane } = Tabs;

class ProjectOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource: [],
      projectColumns: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail",
          render: (text, record) => {
            if (record.other) {
              if (record.detail.methods) {
                return (
                  <div className="render-tip" style={{ width: "100px" }}>
                    <div>{record.detail.methods}</div>
                    {/* <div>
                      {record.detail.methods === "dada2" &&
                        `最大预期错误碱基数：正向 ${record.detail
                          .maxerrorbase &&
                          record.detail.maxerrorbase.split(
                            "."
                          )[0]}，反向 ${record.detail.maxerrorbase &&
                          record.detail.maxerrorbase.split(".")[1]}`}
                      {record.detail.methods === "vesearch" &&
                        `最大预期错误碱基数：${record.detail.maxerrorbase}`}
                    </div> */}
                    {/* <div>
                      嵌合体子序列与父母序列比例阈值：{record.detail.ratio}
                    </div>
                    <div>
                      去除singleton ：
                      {record.detail.rmsingleton === "1" ? "是" : "否"}
                    </div> */}
                  </div>
                );
              } else {
                return <span></span>;
              }
            } else {
              return <span>{text}</span>;
            }
          }
        }
      ],

      first_data: [
        {
          name: "项目编号",
          detail: ""
        },
        {
          name: "合同号",
          detail: ""
        },
        {
          name: "开题单号",
          detail: ""
        },
        {
          name: "项目名称",
          detail: ""
        },
        {
          name: "项目类别",
          detail: ""
        },
        // {
        //   name: "项目描述",
        //   detail: ""
        // },
        {
          name: "项目类型",
          detail: ""
        },
        {
          name: "完成日期",
          detail: ""
        }
      ],

      third_data: [
        {
          name: "测序引物",
          detail: ""
        },
        {
          name: "测序区域",
          detail: ""
        },
        {
          name: "数据库",
          detail: ""
        },
        {
          name: "主要方法",
          detail: {},
          other: true
        },
        {
          name: "流程版本",
          detail: ""
        }
      ],
      plainOptions: [],
      projectColumns2: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: ""
    };
  }

  componentDidMount() {
    let param;
    if (this.props.location.state) {
      this.state.param_data = this.props.location.state;
      //this.state.param_data["project_id"] = "MD201912101515ERUZ"; //临时调试使用的project_id
      param = this.props.location.state;
      this.props.storageParamAction({
        param_data: this.state.param_data,
        param_record: []
      });
    } else {
      const param_data = this.props.param_data;
      // param_data["project_id"] = "MD201912101515ERUZ"; //临时调试使用的project_id
      if (param_data) {
        delete param_data.treat_list;
      }
      this.state.param_data = param_data;
      param = param_data;
    }
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    if (!store.getState().paramData.param_data) return;
    handleFetchPostJson(
      store.getState().paramData.param_data.type === "technique"
        ? api.project_info
        : store.getState().paramData.param_data.type === "inner"
        ? api.user_inner
        : store.getState().paramData.param_data.type === "common"
        ? processApi.shared_project
        : processApi.projectOverviewApi,
      param
    ).then(res => {
      // 新增技术云分析的sample_data和para_info可能无数据
      if (
        res.data &&
        res.data.sample_data &&
        res.data.para_info &&
        res.data.code === 2000
      ) {
        let first_data = this.state.first_data,
          third_data = this.state.third_data,
          para_info = res.data.para_info,
          project_info = res.data.project_info,
          sample_file_content = res.data.sample_data.sample_file_content || [];
        first_data[0]["detail"] =
          project_info.project_id || project_info.analysis_project_id;
        first_data[1]["detail"] = project_info.contract_id;
        first_data[2]["detail"] = project_info.iproject_id;
        first_data[3]["detail"] =
          project_info.project_name || project_info.analysis_project_name;
        first_data[4]["detail"] =
          project_info.project_class || project_info.analysis_project_class;
        // first_data[5]["detail"] =
        //   project_info.project_description ||
        //   project_info.analysis_project_description;
        first_data[5]["detail"] = project_info.project_type;
        first_data[6]["detail"] =
          project_info.project_endtime || project_info.share_time
            ? formatDate(
                new Date(
                  project_info.project_endtime || project_info.share_time
                )
              )
            : "--";
        third_data[0]["detail"] =
          para_info.forward_primer !== ""
            ? `F:${para_info.forward_primer} R:${para_info.reverse_primer}`
            : "";
        third_data[1]["detail"] = para_info.sequencing_region;
        third_data[2]["detail"] = para_info.database;
        third_data[3]["detail"] = para_info.primary_methods;
        third_data[4]["detail"] = para_info.app_version;
        let originalResponse = dataReorganization(sample_file_content);

        let treat_list = { treat_list: res.data.treat_list };
        let param_data = Object.assign(treat_list, this.state.param_data);
        this.props.storageParamAction({
          param_data,
          param_record: []
        });

        this.setState(
          {
            projectColumns2: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            first_data: first_data,
            third_data: third_data,
            return_url: res.data.sample_data.return_url
          },
          () => {
            this.setState({
              dataSource: originalResponse.data
            });
          }
        );
      } else {
        message.error(
          res.data.code === 2000 ? "暂无项目相关信息！" : res.data.message
        );
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
    searchMethod(
      this.state.originalData,
      this.state.projectColumns2,
      value,
      arr
    );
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
        projectColumns2: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  render() {
    const {
      first_data,
      dataSource,
      third_data,
      projectColumns,
      projectColumns2,
      plainOptions,
      return_url
    } = this.state;
    const { state } = this.props.location;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="项目概况"
          project_id={state && state.project_id}
        />
        <div className="analysis-content tabs-modify">
          <Tabs defaultActiveKey="1" onChange={this.callback}>
            <TabPane tab="项目信息" key="1">
              <div className="project-overview other-table-container">
                <Table
                  columns={projectColumns}
                  dataSource={first_data}
                  bordered
                  pagination={false}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
              </div>
            </TabPane>
            <TabPane tab="样本信息" key="2">
              <div
                className="project-overview other-table-container"
                style={{ paddingBottom: "140px" }}
              >
                <div>
                  <TableTitleComponent
                    title="样本信息表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={[
                      { down_format: "tsv", down_url: return_url }
                    ]}
                  />
                </div>
                <TableComponent
                  columns={projectColumns2}
                  dataSource={dataSource}
                  pageSizeOptions={true}
                />
              </div>
            </TabPane>
            <TabPane tab="分析参数" key="3">
              <div className="project-overview other-table-container">
                <Table
                  columns={projectColumns}
                  dataSource={third_data}
                  bordered
                  pagination={false}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    param_data: state.paramData.param_data,
    param_record: state.paramData.param_record
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageParamAction: bindActionCreators(storageParam, dispatch)
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProjectOverview);
