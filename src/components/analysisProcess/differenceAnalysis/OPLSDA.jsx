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
  dataReorganization,
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;
const tabletype = {
  firstTable: "loading",
  secondTable: "score"
};

class OPLSDA extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current1: 1,
      pageSize1: 10,
      total1: 0,
      current2: 1,
      pageSize2: 10,
      total2: 0,
      graphicStyle: "common",
      downloadOptions1: [],
      downloadOptions2: [],
      graphicStyleOptions: [
        {
          name: "common",
          value: "common"
        },
        {
          name: "ellipse",
          value: "ellipse"
        },
        {
          name: "hull",
          value: "hull"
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
              "在左图每个点代表一个物种(默认为属)，点的横坐标和纵坐标为该物种的VIP值(Variable importance in projection),可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的组间丰度差异占总的组间差异的比值；设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到原点的距离呈正比，并以颜色从黄到红指示其数值从小到大。右图每个点代表一个样本，不同颜色的点指示不同样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。",
            table_notes:
              "每个结果文件将给出相应两个分组间的ASV/OTU的倍数(fold change; FC)的log2值，该值标准误(standard error; se)以及P值(Pvalues)和“FDR”校正后的P值(adjPvalue)"
          }
        }
      ],
      searchValue1: "",
      plainOptions1: [],
      columns1: [],
      columns_backend1: [],
      originalData1: [],
      searchOriginalData1: [],
      dataSource1: [],
      searchValue2: "",
      plainOptions2: [],
      columns2: [],
      columns_backend2: [],
      originalData2: [],
      searchOriginalData2: [],
      dataSource2: [],
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      loading: false,
      reSet: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      plot_type: this.state.graphicStyle
    };

    this.dataFromRequest(param, this.state.defaultCurrent);
  }

  dataFromRequest = (param, current) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.OPLSDAApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data1 = res.data.table.loadings_table || [];
        let table_data2 = res.data.table.score_table || [];
        let originalResponse1 = dataReorganization(table_data1);
        let originalResponse2 = dataReorganization(table_data2);
        this.setState(
          {
            columns1: originalResponse1.columns,
            searchOriginalData1: originalResponse1.data,
            originalData1: originalResponse1.data,
            columns_backend1: originalResponse1.columns,
            plainOptions1: originalResponse1.plainOptions,
            total1: originalResponse1.data.length,
            downloadOptions1: res.data.table.loadings_down_table,
            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            columns2: originalResponse2.columns,
            searchOriginalData2: originalResponse2.data,
            originalData2: originalResponse2.data,
            columns_backend2: originalResponse2.columns,
            plainOptions2: originalResponse2.plainOptions,
            total2: originalResponse2.data.length,
            downloadOptions2: res.data.table.score_down_table,
            loading: false
          },
          () => {
            this.state.reSet = false;
          }
        );
        this.getData(
          originalResponse1.data,
          current,
          this.state.pageSize1,
          tabletype.firstTable
        );
        this.getData(
          originalResponse2.data,
          current,
          this.state.pageSize2,
          tabletype.secondTable
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
  };

  searchChangeDebounce = debounce(args => {
    this.searchChange(args.value, args.type);
  });

  searchChange = (value, type) => {
    const arr1 = [],
      arr2 = [];
    if (type === tabletype.firstTable) {
      searchMethod(this.state.originalData1, this.state.columns1, value, arr1);
      this.getData(arr1, this.state.defaultCurrent, this.state.pageSize1, type);
      this.setState({
        searchValue1: value,
        searchOriginalData1: arr1
      });
    } else {
      searchMethod(this.state.originalData2, this.state.columns2, value, arr2);
      this.getData(arr2, this.state.defaultCurrent, this.state.pageSize2, type);
      this.setState({
        searchValue2: value,
        searchOriginalData2: arr2
      });
    }
  };

  getData = (data, current, pageSize, type) => {
    let response = pagingMethod(data, current, pageSize);
    if (type === tabletype.firstTable) {
      this.setState({
        dataSource1: response.dataSource,
        total1: data.length,
        current1: response.current,
        pageSize1: response.pageSize
      });
    } else {
      this.setState({
        dataSource2: response.dataSource,
        total2: data.length,
        current2: response.current,
        pageSize2: response.pageSize
      });
    }
  };

  selectChange = value => {
    this.setState({
      graphicStyle: value
    });
  };

  onTableChange = (current, pageSize, type) => {
    if (type === tabletype.firstTable) {
      this.getData(this.state.searchOriginalData1, current, pageSize, type);
    } else {
      this.getData(this.state.searchOriginalData2, current, pageSize, type);
    }
  };

  checkBoxChange = (value, type) => {
    const new_columns1 = [],
      new_columns2 = [];
    const columns_backend1 = this.state.columns_backend1,
      columns_backend2 = this.state.columns_backend2;
    if (type === tabletype.firstTable) {
      checkBoxChangeMethod(value, columns_backend1, new_columns1);
      this.setState(
        {
          columns1: new_columns1
        },
        () => {
          this.searchChange(this.state.searchValue1, type);
        }
      );
    } else {
      checkBoxChangeMethod(value, columns_backend2, new_columns2);
      this.setState(
        {
          columns2: new_columns2
        },
        () => {
          this.searchChange(this.state.searchValue2, type);
        }
      );
    }
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      plot_type: this.state.graphicStyle
    };
    this.dataFromRequest(param, this.state.defaultCurrent);
  };

  render() {
    const {
      graphicStyleOptions,
      collapseData,
      graphicStyle,
      current1,
      total1,
      pageSize1,
      plainOptions1,
      dataSource1,
      columns1,
      current2,
      total2,
      pageSize2,
      plainOptions2,
      dataSource2,
      columns2,
      isImage,
      downloadOptions1,
      downloadOptions2,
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
          secondTitle="OPLS-DA分析"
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
                  <div>
                    <TableTitleComponent
                      plainOptions={plainOptions1}
                      checkBoxChange={value =>
                        this.checkBoxChange(value, tabletype.firstTable)
                      }
                      searchChange={value =>
                        this.searchChangeDebounce({
                          value: value,
                          type: tabletype.firstTable
                        })
                      }
                      title="OPLS-DA 负荷矩阵表"
                      downloadOptions={downloadOptions1}
                      reSet={reSet}
                    />
                    <TableComponent
                      current={current1}
                      total={total1}
                      pageSize={pageSize1}
                      columns={columns1}
                      onTableChange={(current, pageSize) =>
                        this.onTableChange(
                          current,
                          pageSize,
                          tabletype.firstTable
                        )
                      }
                      dataSource={dataSource1}
                      querySelector="first"
                      loading={loading}
                    />
                  </div>
                  <div>
                    <TableTitleComponent
                      plainOptions={plainOptions2}
                      checkBoxChange={value =>
                        this.checkBoxChange(value, tabletype.secondTable)
                      }
                      searchChange={value => {
                        this.searchChangeDebounce({
                          value: value,
                          type: tabletype.secondTable
                        });
                      }}
                      title="OPLS-DA 得分矩阵表"
                      downloadOptions={downloadOptions2}
                      reSet={reSet}
                    />
                    <TableComponent
                      current={current2}
                      total={total2}
                      pageSize={pageSize2}
                      columns={columns2}
                      onTableChange={(current, pageSize) =>
                        this.onTableChange(
                          current,
                          pageSize,
                          tabletype.secondTable
                        )
                      }
                      dataSource={dataSource2}
                      querySelector="second"
                      loading={loading}
                    />
                  </div>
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
                      <span className="form-content-label">图形样式</span>
                      <Select
                        defaultValue={graphicStyle}
                        onChange={this.selectChange}
                      >
                        {graphicStyleOptions.map(item => {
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
export default OPLSDA;
