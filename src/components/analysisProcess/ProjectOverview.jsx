import React, { Component } from "react";
import HeaderComponent from "../common/analysisCommon/HeaderComponent";
import { Tabs, Table, ConfigProvider } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageParam } from "../../redux/actions/storageParams";
import locale from "antd/lib/locale-provider/zh_CN";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod,
  dataReorganization,
  formatDate
} from "../../utils/tableMethods";
import processApi from "../../fetch/processApi";
import { handleFetchPostJson } from "../../request/request";

const { TabPane } = Tabs;

class ProjectOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource: [],
      current: 1,
      pageSize: 10,
      total: 0,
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
                    <div>
                      最大预期错误碱基数：正向{" "}
                      {record.detail.maxerrorbase.split(".")[0]}，反向{" "}
                      {record.detail.maxerrorbase.split(".")[1]}
                    </div>
                    <div>
                      嵌合体子序列与父母序列比例阈值：{record.detail.ratio}
                    </div>
                    <div>
                      去除singleton ：
                      {record.detail.rmsingleton === "1" ? "是" : "否"}
                    </div>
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
          name: "项目名称",
          detail: ""
        },
        {
          name: "项目类别",
          detail: ""
        },
        {
          name: "项目描述",
          detail: ""
        },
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
      this.props.storageParamAction(this.props.location.state);
      param = this.props.location.state;
    } else {
      param = this.props.param_data;
    }
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.projectOverviewApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let first_data = this.state.first_data,
          third_data = this.state.third_data,
          para_info = res.data.para_info,
          project_info = res.data.project_info,
          sample_file_content = res.data.sample_data.sample_file_content || [];
        first_data[0]["detail"] = project_info.project_id;
        first_data[1]["detail"] = project_info.project_name;
        first_data[2]["detail"] = project_info.project_class;
        first_data[3]["detail"] = project_info.project_description;
        first_data[4]["detail"] = project_info.project_type;
        first_data[5]["detail"] = formatDate(
          new Date(project_info.project_endtime)
        );
        third_data[0]["detail"] =
          para_info.forward_primer !== ""
            ? `F:${para_info.forward_primer} R:${para_info.reverse_primer}`
            : "";
        third_data[1]["detail"] = para_info.sequencing_region;
        third_data[2]["detail"] = para_info.database;
        third_data[3]["detail"] = para_info.primary_methods;
        third_data[4]["detail"] = para_info.app_version;
        let originalResponse = dataReorganization(sample_file_content);
        this.setState({
          projectColumns2: originalResponse.columns,
          searchOriginalData: originalResponse.data,
          originalData: originalResponse.data,
          columns_backend: originalResponse.columns,
          plainOptions: originalResponse.plainOptions,
          total: originalResponse.data.length,
          first_data: first_data,
          third_data: third_data,
          return_url: res.data.sample_data.return_url
        });

        this.getData(
          originalResponse.data,
          this.state.current,
          this.state.pageSize
        );
      }
    });
  };

  searchChange = value => {
    let arr = [];
    searchMethod(
      this.state.originalData,
      this.state.projectColumns2,
      value,
      arr
    );
    this.getData(arr, 1, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  getData = (data, current, pageSize) => {
    let response = pagingMethod(data, current, pageSize);
    this.setState({
      dataSource: response.dataSource,
      total: data.length,
      current: response.current,
      pageSize: response.pageSize
    });
  };

  handleTableChange = value => {
    this.setState({
      current: value.current,
      pageSize: value.pageSize
    });
    this.getData(this.state.searchOriginalData, value.current, value.pageSize);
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

  callback = () => {};

  render() {
    const {
      first_data,
      dataSource,
      third_data,
      projectColumns,
      projectColumns2,
      plainOptions,
      total,
      current,
      pageSize,
      return_url
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="项目概况" />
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
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChange}
                    downloadOptions={[
                      { down_format: "tsv", down_url: return_url }
                    ]}
                  />
                </div>
                <ConfigProvider locale={locale}>
                  <Table
                    columns={projectColumns2}
                    dataSource={dataSource}
                    onChange={this.handleTableChange}
                    bordered
                    pagination={{
                      total: total,
                      current: current,
                      pageSize: pageSize,
                      pageSizeOptions: ["10", "20", "30", "40"],
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: count => {
                        return "共 " + count + " 条";
                      }
                    }}
                    rowKey={(record, index) => `tableKey${index}`}
                  />
                </ConfigProvider>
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
    param_data: state.paramData.param_data
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageParamAction: bindActionCreators(storageParam, dispatch)
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProjectOverview);
