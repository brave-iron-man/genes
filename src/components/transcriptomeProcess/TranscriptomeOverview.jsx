import React, { Component } from "react";
import { Tabs, message, Table } from "antd";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageTranscriptome } from "@redux/actions";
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
import api from "../../fetch/transcriptome";
import manageApi from "../../fetch/manageApi";

import { IconFontSymbol } from "../common/IconFontComponent";

const { TabPane } = Tabs;
const guide =
  "https://genescloud.cn/web/doc/pdf/%E4%BA%91%E5%B9%B3%E5%8F%B0%E6%9D%90%E6%96%99%E6%96%B9%E6%B3%95%E5%92%8C%E7%BB%93%E6%9E%9C%E6%9F%A5%E7%9C%8B%E6%8C%87%E5%8D%97.pdf";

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
        },
        {
          name: "售后邮箱",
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

      annotation_url: "",
      project_id: ""
    };
  }

  componentDidMount() {
    let param,
      project_id = getUrlParam("project_id");
    if (project_id) {
      this.state.transcriptome_data = { project_id: project_id };
      param = { project_id: project_id };
      this.props.storageTranscriptomeAction(this.state.transcriptome_data);
    } else {
      const transcriptome_data = this.props.transcriptome_data || {};
      this.state.transcriptome_data = transcriptome_data;
      param = transcriptome_data;
    }
    this.projectInfo(param);
  }

  // 获取数据
  projectInfo = (param) => {
    const { first_data } = this.state;
    handleFetchGet(`/manager/projectinfo/${param.project_id}`).then((res) => {
      if (res.data.code == 2000) {
        const {
          base_info,
          sample_info,
          annotation_url,
          para_info,
          genome_info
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
        first_data[7].detail = base_info.support_email;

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
      fourthColumns,
      fourth_data,
      project_id
    } = this.state;
    return (
      project_id !== "" && (
        <div className="analysis-container">
          <TranscriptomeHeaderComponent
            firstTitle="项目概况"
            project_id={project_id}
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
                  <div
                    style={{
                      width: "210px",
                      height: "40px",
                      borderRadius: "4px",
                      border: "1px solid #53a9ff",
                      textAlign: "center",
                      lineHeight: "40px",
                      color: "#53a9ff",
                      marginTop: "20px",
                      fontSize: "12px"
                    }}
                  >
                    <a href={guide} target="_blank">
                      <IconFontSymbol
                        icon="icon-check_e"
                        style={{ marginRight: 5, fontSize: 14 }}
                      />
                      云平台材料方法和结果查看指南
                    </a>
                  </div>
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
                    点击下载注释文件
                  </a>
                </div>
              </TabPane>
              <TabPane tab="实验流程" key="5">
                <div style={{ width: "70%" }}>
                  派森诺从样本提取到上机测序，有严格的样本检测、质控流程，通过各环节对样本质量控制，确保数据的真实可信。操作流程如下：
                </div>
                <img
                  src={require("../../image/实验流程.png")}
                  style={{ width: "60%" }}
                />
                <div style={{ width: "70%", marginBottom: 15 }}>
                  本项目通过 Oligo(dT) 磁珠富集总 RNA 中带有 polyA 结构的
                  mRNA，采用离子打断的方式，将 RNA
                  打断到长度300bp左右的片段。选择长度为300bp的片段，这是因为接头长度是固定的，如被打断的片段长度较短，将导致接头序列的比例偏高，从而降低了有效数据的比例；如被打断的片段长度较长，则不利于上机测序过程中簇的生成。以
                  RNA 为模板，用6碱基随机引物和逆转录酶合成 cDNA
                  第一链，并以第一链 cDNA 为模板进行第二链 cDNA 的合成。
                </div>
                <div style={{ width: "70%", marginBottom: 15 }}>
                  文库构建完成后，采用PCR扩增进行文库片段富集，之后根据片段大小进行文库选择，文库大小在450bp。接着，通过
                  Agilent 2100 Bioanalyzer
                  对文库进行质检，再对文库总浓度及文库有效浓度进行检测。然后根据文库的有效浓度以及文库所需数据量，将含有不同
                  Index 序列（各样本加上不同的 Index，最后根据 Index
                  区分各样本的下机数据）的文库按比例进行混合。混合文库统一稀释到2nM，通过碱变性，形成单链文库。
                </div>
                <div style={{ width: "70%", marginBottom: 15 }}>
                  样品经过 RNA
                  抽提、纯化、建库之后，采用第二代测序技术（Next-Generation
                  Sequencing，NGS），基于 Illumina
                  测序平台，对这些文库进行双末端 （Paired-end，PE）测序。
                </div>
              </TabPane>
              <TabPane tab="分析流程" key="6">
                <div style={{ width: "70%", marginBottom: 15 }}>
                  首先对原始下机数据（Raw
                  Data）进行过滤，将过滤后得到的高质量序列(Clean
                  Data)比对到该物种的参考基因组上。
                </div>
                <div style={{ width: "70%", marginBottom: 15 }}>
                  根据比对结果，计算每个基因的表达量。在此基础上，进一步对样品进行表达差异分析、富集分析和聚类分析。对比对上的
                  Reads 进行拼接，还原出转录本序列。
                </div>
                <img
                  src={require("../../image/分析流程.png")}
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
    transcriptome_data: state.transcriptome.transcriptome_data
  };
};

const mapDispatchToProps = (dispatch) => {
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
