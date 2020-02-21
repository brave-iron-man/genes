import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Select } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import { renderOptionMethod } from "../../../utils/tableMethods";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class Krona extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      samlple: "All",
      collapseData: [
        {
          title: "功能简介",
          content:
            "使用Krona软件 (https://github.com/marbl/Krona/wiki)进行群落分类学组成的交互展示。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "该网页文件对样本分类学组成进行交互展示，圆圈从内到外依次代表门、纲、目、科、属五个分类水平，扇形的大小反映了不同分类单元的相对丰度高低，并给出具体数值。在每个分类水平，各分类单元以不同的颜色加以区分。网页左上方提供了图形的可视化选项，可通过点击相应按钮调整图形的尺寸和显示的分类水平深度等。点击图形中某一分类单元，将在网页右上方显示它在各分类层次中所占的比例。",
            table_notes: "无"
          }
        }
      ],
      html_file: "",
      select_list: [],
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
      samlple: this.state.samlple,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = (param, isTreat) => {
    handleFetchPostJson(processApi.kronaApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          select_list: res.data.select_list,
          html_file: res.data.html_file
        });
        if (isTreat) {
          this.setState({
            samlple: res.data.select_list[0]
          });
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  selectChange1 = (value, name) => {
    this.setState({
      treat: value
    });
    let param = {
      project_id: this.state.project_id,
      samlple: "All",
      treat: value
    };
    this.dataFromRequest(param, true);
  };

  selectChange = (value, name) => {
    this.setState({
      samlple: value
    });
    let param = {
      project_id: this.state.project_id,
      samlple: value,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      collapseData,
      html_file,
      samlple,
      select_list,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="Krona物种组成图"
        />
        <div
          className="analysis-process-content1"
          style={{ position: "relative" }}
        >
          <div className="project-overview select-krona-container">
            <span style={{ marginRight: "10px" }}>选择页面</span>
            <Select
              value={samlple}
              onChange={value => this.selectChange(value, "sample")}
              style={{ width: "80px", height: "32px" }}
            >
              {renderOptionMethod(select_list)}
            </Select>
          </div>

          <div className="project-overview select-krona-container-other">
            <span style={{ marginRight: "10px" }}>分组方式</span>
            <Select
              value={treat}
              onChange={value => this.selectChange1(value, "treat")}
              style={{ width: "80px", height: "32px" }}
            >
              {renderOptionMethod(treat_list)}
            </Select>
          </div>

          <div className="iframe-container">
            <iframe
              src={html_file}
              width="100%"
              height="1300px"
              frameBorder="0"
            ></iframe>
          </div>
          {/* <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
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
                key="1"
              >
                <div className="project-overview">
                  <iframe
                    src="http://www.baidu.com"
                    height="500px"
                    width="100%"
                    frameBorder="0"
                  ></iframe>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    结果统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  无表格展示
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
                <div className="right-process-overview"></div>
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
          </div> */}
        </div>
      </div>
    );
  }
}
export default Krona;
