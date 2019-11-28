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

class StochasticAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
      classificationLevel: "ASV_OTU",
      downloadOptions: [],
      classificationLevelOptions: [
        {
          name: "ASV_OTU",
          value: "ASV_OTU"
        },
        {
          name: "phylum",
          value: "phylum"
        },
        {
          name: "class",
          value: "class"
        },
        {
          name: "order",
          value: "order"
        },
        {
          name: "family",
          value: "family"
        },
        {
          name: "genus",
          value: "genus"
        }
      ],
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
              "左图每个点代表一个物种(默认为属)，点的横坐标和纵坐标为该物种的VIP值(Variable importance in projection),可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的组间丰度差异占总的组间差异的比值；设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到原点的距离呈正比，并以颜色从黄到红指示其数值从小到大。右图每个点代表一个样本，不同颜色的点指示不同样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。然而，对OPLS-DA分析的样本排序图，我们建议主要关注样本组间的分离度，分离度越高则表明分类效果越好，即物种排序图中找到的标志物种越有效。我们提供了三种样本排序图展示方式，其中椭圆形虚线圈为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
            table_notes: "无"
          }
        }
      ],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: "",
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: "",
      loadinig: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      class_level: this.state.classificationLevel
    };

    this.dataFromRequest(param, this.state.current, this.state.pageSize);
  }

  dataFromRequest = (param, current, pageSize) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.stochasticAnalysisApi, param).then(res => {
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
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url ? res.data.pdf_url : "",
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

  selectChange = value => {
    this.setState({
      classificationLevel: value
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
    let param = {
      project_id: this.state.project_id,
      class_level: this.state.classificationLevel
    };
    this.dataFromRequest(param, this.state.defaultCurrent, this.state.pageSize);
  };

  render() {
    const {
      classificationLevelOptions,
      collapseData,
      classificationLevel,
      total,
      current,
      pageSize,
      columns,
      plainOptions,
      dataSource,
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
          secondTitle="随机森林分析"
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
                    title="随机森林分析特征重要性表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    current={current}
                    pageSize={pageSize}
                    total={total}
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
                      <span className="form-content-label">分类水平</span>
                      <Select
                        defaultValue={classificationLevel}
                        onChange={this.selectChange}
                      >
                        {classificationLevelOptions.map(item => {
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
export default StochasticAnalysis;
