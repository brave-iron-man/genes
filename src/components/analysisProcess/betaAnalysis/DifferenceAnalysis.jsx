import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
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

class DifferenceAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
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
      collapseData: [
        {
          title: "功能简介",
          content:
            "主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "该网页分三部分，第一部分“Overview”显示了当前分析使用的方法，相关参数，以及总体显著性(p-value)；第二部分“Group significance plots”展示了所有可能的分组间样本距离的箱线图，图片名及x轴标签标识了计算距离的样本组对；第三部分则展示了每对组间比较的显著性(p-value)。图中的箱形图，其边框代表上下四分位数间距(Interquartile range，IQR)，横线代表中位值，上下触须分别代表上下四分位以外的1.5倍IQR范围，圆点表示超过范围的潜在异常值。",
            table_notes: "无"
          }
        }
      ],
      plainOptions: [],
      columns: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      dataSource: [],
      isImage: true,
      reSet: false,
      png_url: "",
      pdf_url: "",
      img_data: "",
      loading: false
    };
  }

  componentDidMount() {
    //获取样本的列表
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      method: this.state.analysisMethod,
      checkout: this.state.checkMethod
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
          sample: res.data.sample_list[0]
        };
        if (type) {
          this.dataFromRequest(
            param_data,
            this.state.current,
            this.state.pageSize
          );
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  dataFromRequest = (param, current, pageSize) => {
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
            searchOriginalData: originalResponse.data,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            total: originalResponse.data.length,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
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
            checkout: this.state.checkMethod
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
      sample: this.state.sampleSelection
    };
    this.dataFromRequest(
      param_data,
      this.state.defaultCurrent,
      this.state.pageSize
    );
  };

  render() {
    const {
      analysisMethodOptions,
      checkMethodOptions,
      sampleSelectionOptions,
      collapseData,
      analysisMethod,
      checkMethod,
      sampleSelection,
      total,
      current,
      pageSize,
      columns,
      plainOptions,
      dataSource,
      isImage,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      reSet,
      loading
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
                    title="差异检验统计表"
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
                      <span className="form-content-label">分析方法</span>
                      <Select
                        defaultValue={analysisMethod}
                        onChange={this.selectChange}
                      >
                        {analysisMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">检验方法</span>
                      <Select
                        defaultValue={checkMethod}
                        onChange={value =>
                          this.selectChange("checkMethod", value)
                        }
                      >
                        {checkMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">样本选择</span>
                      <Select
                        value={sampleSelection}
                        onChange={value =>
                          this.selectChange("sampleSelection", value)
                        }
                      >
                        {sampleSelectionOptions.map(item => {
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
export default DifferenceAnalysis;
