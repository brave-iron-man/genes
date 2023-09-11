import React from "react";
import { Button, message, Popover } from "antd";
import { IconFont } from "../IconFontComponent";
import "../../../style/headerComponent";
import store from "@/redux/store";
import BsaListenTaskComponet from "../../common/bsaComponent/BsaListenTaskComponent";
class BsaHeaderComponent extends React.Component {
  presentationClick = () => {
    sessionStorage.setItem("template_store", JSON.stringify(store.getState()));
    window.open(
      `/report/BsReport?project_id=${
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id
      }&type=${
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.type
      }`,
      "_blank"
    );
  };

  monitoringCallback = (value, type) => {
    this.props.monitoringCallback(value, type);
  };

  render() {
    return (
      <div className="process-header">
        <span className="first-title">{this.props.firstTitle}</span>
        {this.props.secondTitle && <span> / {this.props.secondTitle}</span>}

        <div
          className="presentation-button"
          style={{ display: "flex", alignItems: "center", top: 8 }}
        >
          <div style={{ position: "absolute", top: -6, right: 150 }}>
            <BsaListenTaskComponet
              project_id={this.props.project_id}
              monitoringCallback={this.monitoringCallback}
              reSetTask={this.props.reSetTask}
            />
          </div>
          <Popover content="结果目录">
            <div
              className="presentation-button-result"
              onClick={() => {
                if (!store.getState().bsaAnalysis.bsaAnalysis_data) {
                  message.error("项目编号不存在！");
                  return;
                } else {
                  window.open(
                    `/project/projectList/detail?project_id=${
                      store.getState().bsaAnalysis.bsaAnalysis_data.project_id
                    }&type=${
                      store.getState().bsaAnalysis.bsaAnalysis_data.type
                    }`,
                    "_blank"
                  );
                }
              }}
            >
              <IconFont icon="icon-results_data" iconClass="pb-result-icon" />
            </div>
          </Popover>
          <Button type="primary" onClick={this.presentationClick}>
            生成报告
          </Button>
        </div>
      </div>
    );
  }
}

export default BsaHeaderComponent;
