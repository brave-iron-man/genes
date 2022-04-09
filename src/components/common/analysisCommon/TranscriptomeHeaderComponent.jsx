import React from "react";
import { Button, message, Popover } from "antd";
import { IconFont } from "../IconFontComponent";
import store from "../../../redux/config/Store";
import ListenTaskComponet from "../../common/ListenTaskComponent";
import "../../../style/headerComponent";

class TranscriptomeHeaderComponent extends React.Component {
  presentationClick = () => {
    sessionStorage.setItem("template_store", JSON.stringify(store.getState()));
    window.open(
      `/transPrintPreview?project_id=${
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id
      }&type=${
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.type
      }`,
      "_blank"
    );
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
          {this.props.isBsaAnalysis ? null : (
            <div style={{ position: "absolute", top: -6, right: 154 }}>
              <ListenTaskComponet
                type="transcriptome"
                project_id={this.props.project_id}
              />
            </div>
          )}

          <Popover content="结果目录">
            <div
              className="presentation-button-result"
              onClick={() => {
                if (!store.getState().transcriptome.transcriptome_data) {
                  message.error("项目编号不存在！");
                  return;
                } else {
                  window.open(
                    `/project/projectList/detail/${
                      store.getState().transcriptome.transcriptome_data.type
                    }/${
                      store.getState().transcriptome.transcriptome_data
                        .project_id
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

export default TranscriptomeHeaderComponent;
