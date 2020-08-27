import React, { Component } from "react";
import "../../style/referencePage";
import { transReferenceList } from "../analysisProcess/printPreviewData";
class TransReferencePage extends Component {
  render() {
    return (
      <div className="reference-container">
        <div className="details-content">
          <div className="top-title">参考文献</div>
          <div className="body-contents">
            {transReferenceList.map(item => {
              return <p key={item.key}>{item.detail}</p>;
            })}
          </div>
        </div>
      </div>
    );
  }
}

export default TransReferencePage;
