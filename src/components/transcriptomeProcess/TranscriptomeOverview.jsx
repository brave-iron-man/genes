import React, { Component } from "react";
import { Tabs, message, Table } from "antd";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageTranscriptome } from "../../redux/actions/storageTranscriptome";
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
import api from "../../fetch/transcriptome";
import manageApi from "../../fetch/manageApi";
import { Parser } from "json2csv";

const { TabPane } = Tabs;

const apiType = {
  tec_transcriptome: manageApi.trans_inner,
  transcriptome: api.project_info,
  com_transcriptome: manageApi.shared_trans
};
class TranscriptomeOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      transcriptome_data: {},
      firstColumns: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail"
          // render: (text, record) => {
          //   if (record.other) {
          //     if (record.detail.methods) {
          //       return (
          //         <div className="render-tip" style={{ width: "100px" }}>
          //           <div>{record.detail.methods}</div>
          //         </div>
          //       );
          //     } else {
          //       return <span></span>;
          //     }
          //   } else {
          //     return <span>{text}</span>;
          //   }
          // }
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
      searchValue: "",
      plainOptions: [],
      secondColumns: [],
      second_data: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],

      thirdColumns: [],
      third_data: [],

      fourthColumns: [],
      fourth_data: [],

      annotation_url: ""
    };
    // this.project_id =
    //   store.getState().transcriptome.transcriptome_data &&
    //   store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    let param;
    if (this.props.location.state) {
      this.state.transcriptome_data = this.props.location.state;
      // this.state.transcriptome_data["project_id"] = "TR202007171757YT8N"; //临时调试使用的project_id
      param = this.props.location.state;
      this.props.storageTranscriptomeAction(this.state.transcriptome_data);
    } else {
      const transcriptome_data = this.props.transcriptome_data || {};
      // transcriptome_data["project_id"] = "TR202007171757YT8N"; //临时调试使用的project_id
      this.state.transcriptome_data = transcriptome_data;
      // this.props.storageTranscriptomeAction(this.state.transcriptome_data);
      param = transcriptome_data;
    }
    this.projectInfo(param);
  }

  // 获取数据
  projectInfo = param => {
    const { first_data } = this.state;
    handleFetchPostJson(apiType[param.type], param)
      .then(({ data }) => {
        if (data.code === 2000) {
          first_data[0]["detail"] = data.project_info.project_id;
          first_data[1]["detail"] = data.project_info.contract_id;
          first_data[2]["detail"] = data.project_info.iproject_id;
          first_data[3]["detail"] = data.project_info.project_name;
          first_data[4]["detail"] = data.project_info.project_class;
          // first_data[5]["detail"] = data.project_info.project_description;
          first_data[5]["detail"] = data.project_info.project_type;
          first_data[6]["detail"] = data.project_info.project_endtime
            ? formatDate(new Date(data.project_info.project_endtime))
            : "--";

          let table = dataReorganization(
            data.sample_data.sample_file_content || []
          );
          let downloadOptions = [
            {
              down_format: "tsv",
              down_url: data.sample_data.return_url
            }
          ];
          let thirdTable = columnsDataIndex(data.para_info);
          let fourthTable = columnsDataIndex(data.genome_info);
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
            annotation_url: data.annotation_url
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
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
    // if (this.state.fourth_data.length === 0) {
    // message.info("无数据不可使用！", 1);
    // return;
    // }
    // let json2csvParser = new Parser({ delimiter: "\t" });
    // const data = json2csvParser.parse(this.state.fourth_data);
    // let blob = new Blob([data.replace(/\"/g, "")], { type: `text/tsv` });
    // let pom = document.createElement("a");
    // pom.setAttribute("href", URL.createObjectURL(blob));
    // pom.setAttribute("download", "参考基因组" + `.tsv`);
    // if (document.createEvent) {
    //   var event = document.createEvent("MouseEvents");
    //   event.initEvent("click", true, true);
    //   pom.dispatchEvent(event);
    // } else {
    //   pom.click();
    // }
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
      fourthColumns,
      fourth_data
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent firstTitle="项目概况" />
        <div className="analysis-content tabs-transcriptome">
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
              {/* <div className="other-table-container" style={{ marginTop: -50 }}>
                <TableComponent
                  columns={thirdColumns}
                  dataSource={third_data}
                />
              </div> */}
            </TabPane>
            <TabPane tab="参考基因组" key="4">
              <div className="project-overview other-table-container">
                <Table
                  columns={fourthColumns}
                  dataSource={fourth_data}
                  bordered
                  pagination={false}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
                <a
                  style={{ position: "relative", top: "10px" }}
                  onClick={() => {
                    this.downLoadFile();
                  }}
                >
                  点击下载参考基因组序列文件
                </a>
              </div>
              {/* <div className="other-table-container" style={{ marginTop: -50 }}>
                <TableComponent
                  columns={fourthColumns}
                  dataSource={fourth_data}
                />
              </div> */}
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    transcriptome_data: state.transcriptome.transcriptome_data
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageTranscriptomeAction: bindActionCreators(
      storageTranscriptome,
      dispatch
    )
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(TranscriptomeOverview);
