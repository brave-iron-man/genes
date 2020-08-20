import React from "react";
import { Button } from "antd";
import store from "../../../redux/config/Store";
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
          <Button type="primary" onClick={this.presentationClick}>
            生成报告
          </Button>
        </div>
      </div>
    );
  }
}

export default TranscriptomeHeaderComponent;
