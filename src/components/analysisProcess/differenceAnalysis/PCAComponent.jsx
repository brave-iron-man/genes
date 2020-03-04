import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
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
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { PCAComponent_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const tabletype = {
  firstTable: "sample",
  secondTable: "taxa"
};

class PCAComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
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
      searchValue1: "",
      plainOptions1: [],
      columns1: [],
      columns_backend1: [],
      originalData1: [],
      dataSource1: [],
      searchValue2: "",
      plainOptions2: [],
      columns2: [],
      columns_backend2: [],
      originalData2: [],
      dataSource2: [],
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      loading: false,
      reSet: false,
      treat: "",
      treat_list: []
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id,
      plot_type: this.state.graphicStyle,
      treat: treat_list[0] ? treat_list[0] : ""
    };

    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.pcaApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data1 = res.data.table.sample_table || [];
        let table_data2 = res.data.table.taxa_table || [];
        let originalResponse1 = dataReorganization(table_data1);
        let originalResponse2 = dataReorganization(table_data2);
        this.setState(
          {
            columns1: originalResponse1.columns,
            originalData1: originalResponse1.data,
            columns_backend1: originalResponse1.columns,
            plainOptions1: originalResponse1.plainOptions,
            downloadOptions1: res.data.table.sample_down_table,

            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            loading: false,

            columns2: originalResponse2.columns,
            originalData2: originalResponse2.data,
            columns_backend2: originalResponse2.columns,
            plainOptions2: originalResponse2.plainOptions,
            downloadOptions2: res.data.table.taxa_down_table
          },
          () => {
            this.setState({
              dataSource1: originalResponse1.data,
              dataSource2: originalResponse2.data,
              reSet: false
            });
          }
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
      this.setState({
        searchValue1: value,
        dataSource1: arr1
      });
    } else {
      searchMethod(this.state.originalData2, this.state.columns2, value, arr2);
      this.setState({
        searchValue2: value,
        dataSource2: arr2
      });
    }
  };

  selectChange = (value, name) => {
    this.state[name] = value;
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
      plot_type: this.state.graphicStyle,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      graphicStyleOptions,
      graphicStyle,
      plainOptions1,
      dataSource1,
      columns1,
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
      loading,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="PCA分析"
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
                    图(Figures)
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
                      <div className="no-image-container">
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
                    表(Tables)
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
                      title="PCA Sample Score"
                      searchChange={value =>
                        this.searchChangeDebounce({
                          value: value,
                          type: tabletype.firstTable
                        })
                      }
                      downloadOptions={downloadOptions1}
                      reSet={reSet}
                    />
                    <TableComponent
                      columns={columns1}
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
                      title="PCA Taxa Score"
                      searchChange={value =>
                        this.searchChangeDebounce({
                          value: value,
                          type: tabletype.secondTable
                        })
                      }
                      downloadOptions={downloadOptions2}
                      reSet={reSet}
                    />
                    <TableComponent
                      columns={columns2}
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
                  <CollapseComponent collapseData={PCAComponent_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange(value, "treat")}
                    />

                    <SelectAnalysisComponent
                      value={graphicStyle}
                      selectOptionsArr={graphicStyleOptions}
                      labelName="图形样式"
                      selectChange={value =>
                        this.selectChange(value, "graphicStyle")
                      }
                    />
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
                      header="X轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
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
export default PCAComponent;
