import React, { Component } from "react";
import { history } from "../App";
import { Tabs } from "antd";
import HomeNav from "../components/home/HomeNav";
import $ from "jquery";
import "../style/cloudClassroom";
const { TabPane } = Tabs;
class CloudClassroom extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div className="cloud-classroom-container">
        <HomeNav class=" class-home" isClassroom={true} />
        <div className="cloud-classroom">
          <div className="cloud-classroom-top">
            <div className="cl-top-content">
              <div className="clt-content-left">
                <div className="cltc-left-title">基因云学院</div>
                <div className="cltc-left-txt">
                  多样化的在线知识，让学识技能快速精进
                </div>
              </div>
              <img
                src={require("../image/cloud_college.png")}
                className="clt-content-right"
              />
            </div>
          </div>
          <div className="cloud-classroom-bottom">
            <Tabs className="cl-bottom-tab">
              <TabPane tab="Tab Title 1" key="1">
                <p>Content of Tab Pane 1</p>
                <p>Content of Tab Pane 1</p>
                <p>Content of Tab Pane 1</p>
              </TabPane>
              <TabPane tab="Tab Title 2" key="2">
                <p>Content of Tab Pane 2</p>
                <p>Content of Tab Pane 2</p>
                <p>Content of Tab Pane 2</p>
              </TabPane>
              <TabPane tab="Tab Title 3" key="3">
                <p>Content of Tab Pane 3</p>
                <p>Content of Tab Pane 3</p>
                <p>Content of Tab Pane 3</p>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default CloudClassroom;
