import React, { Component } from "react";
import { Tabs, message, Table } from "antd";
import BsaHeaderComponent from "../common/analysisCommon/BsaHeaderComponent";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageBsa } from "@redux/actions";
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
import { getUrlParam } from "@/utils/commonMethod";
import { handleFetchGet } from "../../request/request";
const { TabPane } = Tabs;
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

      annotation_url: "",
      project_id: ""
    };
  }

  componentDidMount() {
    let param,
      project_id = getUrlParam("project_id");
    if (project_id) {
      this.state.bsaAnalysis_data = { project_id: project_id };
      param = { project_id: project_id };
      this.props.storageBsaAnalysisAction(this.state.bsaAnalysis_data);
    } else {
      const bsaAnalysis_data = this.props.bsaAnalysis_data || {};
      this.state.bsaAnalysis_data = bsaAnalysis_data;
      param = bsaAnalysis_data;
    }
    // this.projectInfo(param);
  }

  // 获取数据
  projectInfo = (param) => {
    const { first_data } = this.state;
    handleFetchGet(`/manager/projectinfo/${param.project_id}`).then((res) => {
      if (res.data.code == 2000) {
        const {
          base_info,
          sample_info,
          para_info,
          genome_info,
          annotation_url
        } = res.data.payload;
        first_data[0].detail = base_info.project_id;
        first_data[1].detail = base_info.contract_id;
        first_data[2].detail = base_info.iproject_id;
        first_data[3].detail = base_info.project_name;
        first_data[4].detail = base_info.project_class;
        first_data[5].detail = base_info.project_type;
        first_data[6].detail = base_info.project_endtime
          ? formatDate(new Date(base_info.project_endtime))
          : "--";

        let table = dataReorganization(sample_info.content || []);
        let downloadOptions = [
          {
            down_format: "tsv",
            down_url: sample_info.downlink
          }
        ];
        let thirdTable = columnsDataIndex(para_info);
        let fourthTable = columnsDataIndex(genome_info);
        this.setState({
          first_data,
          downloadOptions,
          secondColumns: table.columns,
          originalData: table.data,
          second_data: table.data,
          columns_backend: table.columns,
          plainOptions: table.plainOptions,
          thirdColumns: thirdTable.columns,
          third_data: thirdTable.dataSource,
          fourthColumns: fourthTable.columns,
          fourth_data: fourthTable.dataSource,
          annotation_url: annotation_url,
          project_id: param.project_id
        });
      } else {
        message.error(data.message);
      }
    });
  };

  searchChangeDebounce = debounce((value) => {
    this.searchChange(value);
  });

  searchChange = (value) => {
    let arr = [];
    searchMethod(this.state.originalData, this.state.secondColumns, value, arr);
    this.setState({
      searchValue: value,
      second_data: arr
    });
  };

  checkBoxChange = (value) => {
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
      first_data,
      plainOptions,
      downloadOptions,
      secondColumns,
      second_data,
      thirdColumns,
      third_data,
      project_id
    } = this.state;
    return (
      project_id !== "" && (
        <div className="analysis-container">
          <BsaHeaderComponent firstTitle="项目概况" project_id={project_id} />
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
              </TabPane>
              <TabPane tab="分析流程" key="4">
                <div style={{ width: "70%", marginBottom: 15 }}>
                  首先对高通量测序的原始下机数据根据序列质量进行初步评估与过滤，获得高质量数据。将高质量数据比对到参考基因组，统计比对信息。鉴定变异位点，统计变异的信息，绘制具备论文发表水准的变异位点分布图，全方位、客观地呈现以上分析结果。对变异的信息做注释，并以图表的形式展示相应的注释结果。定位控制性状的候选区间，对候选位点做注释，对相应的候选基因做GO、KEGG注释。并在候选区间内开发分子标记，设计引物。
                </div>
                <img
                  src={require("../../image/BSA.jpg")}
                  style={{ width: "60%" }}
                />
              </TabPane>
            </Tabs>
          </div>
        </div>
      )
    );
  }
}

const mapStateToProps = (state) => {
  return {
    bsaAnalysis_data: state.bsaAnalysis.bsaAnalysis_data
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    storageBsaAnalysisAction: bindActionCreators(storageBsa, dispatch)
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(BsaAnalysisOverview);
