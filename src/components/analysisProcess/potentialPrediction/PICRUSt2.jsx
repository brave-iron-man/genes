import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Table } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { PICRUSt2_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import "../../../style/tableComponent";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class PICRUSt2 extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      treat: "",
      treat_list: [],
      dataSource: [],
      loading: false,
      columns: [
        {
          title: "表格名称",
          dataIndex: "intro"
        },
        {
          title: "下载链接",
          dataIndex: "name",
          render: (text, record) => {
            return (
              <div>
                <a onClick={() => this.uploadClick(record.down_url)}>{text}</a>
              </div>
            );
          }
        }
      ]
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
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  uploadClick = value => {
    window.location.href = value;
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.PICRUSt2Api, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          dataSource: res.data.res,
          loading: false
        });
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
  };

  selectChange = value => {
    this.state.treat = value;
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  render() {
    const { treat, treat_list, columns, dataSource, loading } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="PICRUSt2分析" />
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
                  <div className="image-container">
                    <div className="no-image-container">
                      <img
                        className="no-image"
                        src={require("../../../image/no_image.png")}
                      />
                      <div className="bottom-text">暂无图片</div>
                    </div>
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
                  <div className="table-paginaion-container1">
                    <div className="table-container1">
                      <Table
                        bordered={true}
                        pagination={false}
                        columns={columns}
                        dataSource={dataSource}
                        rowKey={(record, index) => `tableKey${index}`}
                        loading={loading}
                      />
                    </div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={PICRUSt2_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={this.selectChange}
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
export default PICRUSt2;
