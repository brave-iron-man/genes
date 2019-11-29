import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class MetagenomeSeq extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
      dataType: "",
      downloadOptions: [],
      dataTypeOptions: [],
      upType: "",
      upTypeOptionds: [],
      collapseData: [
        {
          title: "功能简介",
          content:
            "主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal  analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "在以上两图分别采用ASV/OTU在分组A或B出现频次大于等于0.5(默认值)作为条件，对metagenomeSeq分析结果进行过滤。图中，横坐标为ASV/OTU按照其英文分类学信息名称(从门到种的信息)的排序；纵坐标为-log10(adj-Pvalue)值，差异越显著，Y轴位置越高。坐标系内每个圆点或圈代表1个ASV/OTU，大小代表其相对丰度(以log2(CPM/n)为单位；CPM: copy per million；n：sample number)，虚线分隔了显著差异(以上)与不显著的ASV/OTU，显著差异的点用彩色圆点或圆环标志，不显著的用灰色圆环表示，该分组内显著上调的用彩色实心圆点显示。图中，圆点的颜色标识其门水平名称并标注于图底部(显著上调的点数前10的门)；对显著上调的点数排在前15的目(默认值)，添加灰度背景，且该目的名称标注于图顶部。通过上图，我们可以找出各分组显著上调的ASV/OTU,以及上调较多的门和目。",
            table_notes:
              "每个结果文件将给出相应两个分组间的ASV/OTU的倍数(fold change; FC)的log2值，该值标准误(standard error; se)以及P值(Pvalues)和“FDR”校正后的P值(adjPvalue)"
          }
        }
      ],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      dataSource: [],
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: false,
      loading: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.getVsListData(param);
  }

  getVsListData = param => {
    let dataTypeOptions = [],
      upTypeOptionds = [
        { name: "", value: "" },
        { name: "", value: "" }
      ];
    handleFetchPostJson(processApi.vslistApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        res.data.vs_list.map(item => {
          let obj = {};
          obj["name"] = item;
          obj["value"] = item;
          dataTypeOptions.push(obj);
        });

        upTypeOptionds[0]["name"] = res.data.vs_list[0].split("_")[0];
        upTypeOptionds[0]["value"] = res.data.vs_list[0].split("_")[0];
        upTypeOptionds[1]["name"] = res.data.vs_list[0].split("_")[2];
        upTypeOptionds[1]["value"] = res.data.vs_list[0].split("_")[2];

        this.setState({
          dataTypeOptions: dataTypeOptions,
          dataType: res.data.vs_list[0],
          upTypeOptionds: upTypeOptionds,
          upType: upTypeOptionds[0]["value"]
        });

        let param_data = {
          project_id: store.getState().paramData.param_data.project_id,
          compare_type: res.data.vs_list[0],
          sample: upTypeOptionds[0]["value"]
        };

        this.dataFromRequest(
          param_data,
          this.state.current,
          this.state.pageSize
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  dataFromRequest = (param, current, pageSize) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.metaSeqApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            searchOriginalData: originalResponse.data,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            total: originalResponse.data.length,
            downloadOptions: res.data.table.down_table,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            img_data: res.data.img_data,
            reSet: true,
            loading: false
          },
          () => {
            this.state.reSet = false;
          }
        );
        this.getData(originalResponse.data, current, pageSize);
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
    this.getData(arr, this.state.defaultCurrent, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  onTableChange = (current, pageSize) => {
    this.getData(this.state.searchOriginalData, current, pageSize);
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

  selectChange = (name, value) => {
    if (name === "dataType") {
      let upTypeOptionds = [
        { name: "", value: "" },
        { name: "", value: "" }
      ];
      upTypeOptionds[0]["name"] = value.split("_")[0];
      upTypeOptionds[0]["value"] = value.split("_")[0];
      upTypeOptionds[1]["name"] = value.split("_")[2];
      upTypeOptionds[1]["value"] = value.split("_")[2];
      this.setState({
        [name]: value,
        upType: upTypeOptionds[0].value,
        upTypeOptionds: upTypeOptionds
      });
    }
    this.setState({
      [name]: value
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

  submitClick = () => {
    let param_data = {
      project_id: this.state.project_id,
      compare_type: this.state.dataType,
      sample: this.state.upType
    };
    this.dataFromRequest(
      param_data,
      this.state.defaultCurrent,
      this.state.pageSize
    );
  };

  render() {
    const {
      dataTypeOptions,
      upTypeOptionds,
      collapseData,
      dataType,
      upType,
      current,
      total,
      pageSize,
      columns,
      dataSource,
      plainOptions,
      isImage,
      downloadOptions,
      png_url,
      pdf_url,
      img_data,
      reSet,
      loading
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="MetagenomeSeq分析"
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
                    结果统计图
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
                      <div>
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
                    结果统计表
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="样本组两两比较的metagenomeSeq检验结果"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    onTableChange={this.onTableChange}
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
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">比较类型</span>
                      <Select
                        value={dataType}
                        onChange={value => this.selectChange("dataType", value)}
                      >
                        {dataTypeOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">上调样本</span>
                      <Select
                        value={upType}
                        onChange={value => this.selectChange("upType", value)}
                      >
                        {upTypeOptionds.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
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
                      header="Y轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Z轴设置"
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
export default MetagenomeSeq;
