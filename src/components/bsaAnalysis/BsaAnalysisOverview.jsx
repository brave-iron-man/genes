import React, { Component } from "react";
import { Tabs, message, Table } from "antd";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageBsa } from "../../redux/actions/storageBsa";
import TableComponent from "../common/analysisCommon/TableComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  formatDate,
  debounce
} from "../../utils/tableMethods";
import { columnsDataIndex } from "../../utils/utils";
import { handleFetchPostJson } from "../../request/request";
import api from "../../fetch/bsaAnalysisApi";
import manageApi from "../../fetch/manageApi";

const { TabPane } = Tabs;

const apiType = {
  tec_transcriptome: manageApi.trans_inner,
  bsaAnalysis: api.project_info,
  com_transcriptome: manageApi.shared_trans
};
class BsaAnalysisOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      bsaAnalysis_data: {},
      firstColumns: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail"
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
        {
          name: "项目类型",
          detail: ""
        },
        {
          name: "完成日期",
          detail: ""
        }
      ],
      searchValue: "",
      plainOptions: [],
      secondColumns: [],
      second_data: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],

      thirdColumns: [],
      third_data: [],

      annotation_url: ""
    };
  }

  componentDidMount() {
    let param;
    if (this.props.location.state) {
      this.state.bsaAnalysis_data = this.props.location.state;
      param = this.props.location.state;
      this.props.storageBsaAnalysisAction(this.state.bsaAnalysis_data);
    } else {
      const bsaAnalysis_data = this.props.bsaAnalysis_data || {};
      this.state.bsaAnalysis_data = bsaAnalysis_data;
      param = bsaAnalysis_data;
    }
    this.projectInfo(param);
  }

  // 获取数据
  projectInfo = param => {
    const { first_data } = this.state;
    handleFetchPostJson(apiType[param.type], param).then(({ data }) => {
      if (data.code === 2000) {
        first_data[0]["detail"] = data.project_info.project_id;
        first_data[1]["detail"] = data.project_info.contract_id;
        first_data[2]["detail"] = data.project_info.iproject_id;
        first_data[3]["detail"] = data.project_info.project_name;
        first_data[4]["detail"] = data.project_info.project_class;
        first_data[5]["detail"] = data.project_info.project_type;
        first_data[6]["detail"] = data.project_info.project_endtime
          ? formatDate(new Date(data.project_info.project_endtime))
          : "--";

        // let table = dataReorganization(
        //   data.sample_data.sample_file_content || []
        // );
        // let downloadOptions = [
        //   {
        //     down_format: "tsv",
        //     down_url: data.sample_data.return_url
        //   }
        // ];
        // let thirdTable = columnsDataIndex(data.para_info);
        // let fourthTable = columnsDataIndex(data.genome_info);
        this.setState({
          first_data
          // downloadOptions,
          // secondColumns: table.columns,
          // originalData: table.data,
          // second_data: table.data,
          // columns_backend: table.columns,
          // plainOptions: table.plainOptions
          // thirdColumns: thirdTable.columns,
          // third_data: thirdTable.dataSource,
          // fourthColumns: fourthTable.columns,
          // fourth_data: fourthTable.dataSource,
          // annotation_url: data.annotation_url
        });
      } else {
        message.error(data.message);
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
    searchMethod(this.state.originalData, this.state.secondColumns, value, arr);
    this.setState({
      searchValue: value,
      second_data: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        secondColumns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  downLoadFile = () => {
    const { annotation_url } = this.state;
    if (!annotation_url) {
      message.info("无数据不可使用！", 1);
      return;
    } else {
      location.href = annotation_url;
    }
  };

  render() {
    const {
      firstColumns,
      first_data
      // plainOptions,
      // downloadOptions,
      // secondColumns,
      // second_data,
      // thirdColumns,
      // third_data
    } = this.state;
    const { state } = this.props.location;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="项目概况"
          project_id={state && state.project_id}
          isBsaAnalysis={true}
        />
        <div
          className="analysis-content tabs-transcriptome"
          style={{ paddingLeft: "30px" }}
        >
          <Tabs defaultActiveKey="1">
            <TabPane tab="项目信息" key="1">
              <div className="project-overview other-table-container">
                <Table
                  columns={firstColumns}
                  dataSource={first_data}
                  bordered
                  pagination={false}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
              </div>
            </TabPane>
            {/* <TabPane tab="样本信息" key="2">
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
                    downloadOptions={downloadOptions}
                  />
                </div>
                <TableComponent
                  columns={secondColumns}
                  dataSource={second_data}
                />
              </div>
            </TabPane>
            <TabPane tab="分析参数" key="3">
              <div className="project-overview other-table-container">
                <Table
                  columns={thirdColumns}
                  dataSource={third_data}
                  bordered
                  pagination={false}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
              </div>
            </TabPane> */}
          </Tabs>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    bsaAnalysis_data: state.bsaAnalysis.bsaAnalysis_data
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageBsaAnalysisAction: bindActionCreators(storageBsa, dispatch)
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(BsaAnalysisOverview);
